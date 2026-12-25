// @vitest-environment node
import { describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

vi.mock("server-only", () => ({}));

import { POST } from "./route";
import { emptyAnswers } from "@/lib/phone-doctor/schema";

function request(form: FormData, ip = "203.0.113.1") {
  return new NextRequest("http://localhost/api/phone-doctor/check", {
    method: "POST",
    body: form,
    headers: { "x-forwarded-for": ip },
  });
}

function form(fields: unknown, photos = false) {
  const f = new FormData();
  f.set("fields", JSON.stringify(fields));
  if (photos) {
    for (const slot of ["front", "back", "sides"]) {
      f.set(slot, new Blob([new Uint8Array([1, 2, 3])], { type: "image/webp" }), `${slot}.webp`);
    }
  }
  return f;
}

const valid = {
  modelSlug: "galaxy-s23",
  storageGb: 256,
  answers: { ...emptyAnswers(), pta: "pta_approved", screen: "flawless", body: "minor_marks" },
};

describe("POST /api/phone-doctor/check", () => {
  it("says the AI check is off and asks for answers when none are given", async () => {
    const res = await POST(
      request(form({ ...valid, answers: emptyAnswers() }, true), "203.0.113.10"),
    );
    expect(res.status).toBe(200);
    expect(res.headers.get("cache-control")).toBe("no-store");
    await expect(res.json()).resolves.toEqual({ status: "needs_self_assessment", ai: "off" });
  });

  it("returns an estimate from the questionnaire", async () => {
    const res = await POST(request(form(valid), "203.0.113.11"));
    const body = await res.json();
    expect(body).toMatchObject({
      status: "result",
      ai: "off",
      grade: { source: "self" },
      estimate: { ok: true },
    });
    expect(body.estimate.low % 500).toBe(0);
  });

  it("rejects bad input", async () => {
    const res = await POST(request(form({ modelSlug: "../etc" }), "203.0.113.12"));
    expect(res.status).toBe(400);
    const notJson = new FormData();
    notJson.set("fields", "{");
    expect((await POST(request(notJson, "203.0.113.12"))).status).toBe(400);
  });

  it("rejects photos of the wrong type or size", async () => {
    const f = form(valid);
    f.set("front", new Blob(["<svg/>"], { type: "image/svg+xml" }), "x.svg");
    expect((await POST(request(f, "203.0.113.13"))).status).toBe(400);
    const big = form(valid);
    big.set("front", new Blob([new Uint8Array(3 * 1024 * 1024)], { type: "image/webp" }), "x.webp");
    expect((await POST(request(big, "203.0.113.13"))).status).toBe(413);
  });

  it("rate-limits one address", async () => {
    let last = 200;
    for (let i = 0; i < 13; i++) last = (await POST(request(form(valid), "198.51.100.7"))).status;
    expect(last).toBe(429);
    expect((await POST(request(form(valid), "198.51.100.8"))).status).toBe(200);
  });
});
