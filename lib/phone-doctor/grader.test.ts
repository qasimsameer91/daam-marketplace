import { describe, expect, it } from "vitest";
import { getConfiguredGrader, gradePhotos, isAiCheckEnabled, type PhoneGrader } from "./grader";

const PHOTOS = (["front", "back", "sides"] as const).map((slot) => ({
  slot,
  mediaType: "image/webp" as const,
  data: new Uint8Array([1, 2, 3]),
}));
const CTX = { modelName: "Apple iPhone 13" };

function fake(answer: () => Promise<unknown>): PhoneGrader {
  return { id: "fake", grade: () => answer() };
}

describe("grader", () => {
  it("is switched off: no provider is configured", () => {
    expect(getConfiguredGrader({ AI_GATEWAY_API_KEY: "x", PHONE_DOCTOR_MODEL: "y" })).toBeNull();
    expect(isAiCheckEnabled({})).toBe(false);
  });

  it("returns off without a grader", async () => {
    await expect(gradePhotos(null, PHOTOS, CTX)).resolves.toEqual({ status: "off" });
  });

  it("accepts a valid answer", async () => {
    const result = {
      screen: "minor_scratches",
      body: "flawless",
      notes: ["Light scratches near the top edge"],
      confidence: 0.8,
    };
    await expect(
      gradePhotos(
        fake(async () => result),
        PHOTOS,
        CTX,
      ),
    ).resolves.toEqual({
      status: "graded",
      result,
      grader: "fake",
    });
  });

  it("rejects answers that don't match the schema", async () => {
    for (const bad of [
      null,
      "flawless",
      { screen: "perfect", body: "flawless", notes: [], confidence: 1 },
      { screen: "flawless", body: "flawless", notes: [], confidence: 2 },
      { screen: "flawless", body: "flawless", notes: Array(6).fill("x"), confidence: 1 },
    ]) {
      await expect(
        gradePhotos(
          fake(async () => bad),
          PHOTOS,
          CTX,
        ),
      ).resolves.toEqual({
        status: "failed",
        reason: "invalid_output",
      });
    }
  });

  it("reports errors and timeouts as failures", async () => {
    await expect(
      gradePhotos(
        fake(async () => {
          throw new Error("boom");
        }),
        PHOTOS,
        CTX,
      ),
    ).resolves.toEqual({ status: "failed", reason: "error" });
    await expect(
      gradePhotos(
        fake(() => new Promise(() => {})),
        PHOTOS,
        CTX,
        20,
      ),
    ).resolves.toEqual({ status: "failed", reason: "timeout" });
  });
});
