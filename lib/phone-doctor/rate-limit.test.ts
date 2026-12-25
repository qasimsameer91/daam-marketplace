import { describe, expect, it } from "vitest";
import { clientKey, createRateLimiter } from "./rate-limit";

describe("createRateLimiter", () => {
  it("allows up to the limit, then blocks until the window resets", () => {
    const rl = createRateLimiter({ limit: 2, windowMs: 60_000 });
    expect(rl.check("a", 0)).toEqual({ ok: true });
    expect(rl.check("a", 1_000)).toEqual({ ok: true });
    expect(rl.check("a", 2_000)).toEqual({ ok: false, retryAfterSeconds: 58 });
    expect(rl.check("b", 2_000)).toEqual({ ok: true });
    expect(rl.check("a", 60_000)).toEqual({ ok: true });
  });

  it("keeps memory bounded", () => {
    const rl = createRateLimiter({ limit: 1, windowMs: 60_000, maxKeys: 3 });
    for (let i = 0; i < 10; i++) rl.check(`k${i}`, i);
    expect(rl.size()).toBeLessThanOrEqual(3);
  });
});

describe("clientKey", () => {
  it("uses the first forwarded address, then x-real-ip", () => {
    expect(clientKey(new Headers({ "x-forwarded-for": "1.2.3.4, 10.0.0.1" }))).toBe("1.2.3.4");
    expect(clientKey(new Headers({ "x-real-ip": "5.6.7.8" }))).toBe("5.6.7.8");
    expect(clientKey(new Headers())).toBe("unknown");
  });
});
