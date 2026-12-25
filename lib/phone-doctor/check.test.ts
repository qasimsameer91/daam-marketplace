// @vitest-environment node
import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { runCheck, type CheckDeps } from "./check";
import type { PhoneGrader } from "./grader";
import { emptyAnswers, type CheckFields } from "./schema";

const PHOTOS = (["front", "back", "sides"] as const).map((slot) => ({
  slot,
  type: "image/webp",
  bytes: new Uint8Array([1, 2, 3]),
}));

function fields(over: Partial<CheckFields> = {}, answers = {}): CheckFields {
  return {
    modelSlug: "galaxy-s23",
    storageGb: 128,
    answers: { ...emptyAnswers(), pta: "pta_approved", batteryHealth: 92, ...answers },
    ...over,
  };
}

function deps(grader: PhoneGrader | null = null): CheckDeps {
  return { grader, currentYear: 2026, preparePhoto: async (b) => b };
}

describe("runCheck", () => {
  it("asks for a self-assessment when the AI check is off", async () => {
    await expect(runCheck(fields(), PHOTOS, deps())).resolves.toEqual({
      status: "needs_self_assessment",
      ai: "off",
    });
  });

  it("estimates from the owner's answers when the AI check is off", async () => {
    const r = await runCheck(
      fields({}, { screen: "minor_scratches", body: "flawless" }),
      [],
      deps(),
    );
    expect(r.status).toBe("result");
    if (r.status !== "result") return;
    expect(r.ai).toBe("off");
    expect(r.grade).toEqual({
      source: "self",
      screen: "minor_scratches",
      body: "flawless",
      notes: [],
      confidence: null,
    });
    expect(r.modelName).toBe("Samsung Galaxy S23");
    expect(r.estimate.ok).toBe(true);
    if (r.estimate.ok) {
      expect(r.estimate.reference.source).toBe("daam_store");
      expect(r.estimate.low).toBeLessThan(r.estimate.high);
      expect(r.estimate.notes).toContain("self_assessed");
    }
  });

  it("uses a validated AI grade when a grader is configured", async () => {
    const grade = vi.fn(async () => ({
      screen: "cracked",
      body: "minor_marks",
      notes: ["Crack across the lower screen"],
      confidence: 0.9,
    }));
    const r = await runCheck(
      fields({}, { screen: "flawless", body: "flawless" }),
      PHOTOS,
      deps({ id: "fake", grade }),
    );
    expect(grade).toHaveBeenCalledOnce();
    expect(r).toMatchObject({
      status: "result",
      ai: "graded",
      grade: { source: "ai", screen: "cracked" },
    });
  });

  it("falls back to the owner's answers when the AI check fails, and says it failed", async () => {
    const broken: PhoneGrader = { id: "fake", grade: async () => ({ nonsense: true }) };
    await expect(runCheck(fields(), PHOTOS, deps(broken))).resolves.toEqual({
      status: "needs_self_assessment",
      ai: "failed",
    });
    const r = await runCheck(
      fields({}, { screen: "flawless", body: "flawless" }),
      PHOTOS,
      deps(broken),
    );
    expect(r).toMatchObject({ status: "result", ai: "failed", grade: { source: "self" } });
  });

  it("rejects photos that can't be prepared", async () => {
    const grader: PhoneGrader = { id: "fake", grade: vi.fn() };
    const r = await runCheck(fields(), PHOTOS, {
      ...deps(grader),
      preparePhoto: async () => {
        throw new Error("Invalid photo");
      },
    });
    expect(r).toEqual({ status: "error", code: "bad_photo" });
    expect(grader.grade).not.toHaveBeenCalled();
  });

  it("gives no estimate (and spends no AI check) when Daam has no price", async () => {
    const grader: PhoneGrader = { id: "fake", grade: vi.fn() };
    const r = await runCheck(fields({ modelSlug: "pixel-7" }), PHOTOS, deps(grader));
    expect(r).toMatchObject({
      status: "result",
      ai: "skipped",
      grade: null,
      estimate: { ok: false, reason: "no_reference_price" },
    });
    expect(grader.grade).not.toHaveBeenCalled();
  });

  it("rejects unknown models and ignores storage sizes the model doesn't have", async () => {
    await expect(runCheck(fields({ modelSlug: "no-such-phone" }), [], deps())).resolves.toEqual({
      status: "error",
      code: "unknown_model",
    });
    const r = await runCheck(
      fields({ storageGb: 999 }, { screen: "flawless", body: "flawless" }),
      [],
      deps(),
    );
    expect(r).toMatchObject({ status: "result", storageGb: null });
  });
});
