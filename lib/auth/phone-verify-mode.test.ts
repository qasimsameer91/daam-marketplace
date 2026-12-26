import { afterEach, describe, expect, it, vi } from "vitest";
import { decidePhoneGate } from "./phone-gate";
import { isPhoneVerifyOn, resolvePhoneVerify } from "./phone-verify-mode";

afterEach(() => vi.unstubAllEnvs());

describe("phone verification flag", () => {
  it("is on only for exactly 'on' with real sign-in", () => {
    expect(resolvePhoneVerify("on", true)).toBe(true);
    expect(resolvePhoneVerify("on", false)).toBe(false);
    for (const v of [undefined, null, "", "ON", "true", "1", " on"]) {
      expect(resolvePhoneVerify(v, true)).toBe(false);
    }
  });

  it("reads NEXT_PUBLIC_PHONE_VERIFY on top of NEXT_PUBLIC_AUTH_MODE", () => {
    vi.stubEnv("NEXT_PUBLIC_PHONE_VERIFY", "on");
    vi.stubEnv("NEXT_PUBLIC_AUTH_MODE", "");
    expect(isPhoneVerifyOn()).toBe(false);
    vi.stubEnv("NEXT_PUBLIC_AUTH_MODE", "real");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://example.supabase.co");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "anon");
    expect(isPhoneVerifyOn()).toBe(true);
    vi.stubEnv("NEXT_PUBLIC_PHONE_VERIFY", "");
    expect(isPhoneVerifyOn()).toBe(false);
  });
});

describe("decidePhoneGate", () => {
  it("publishes once the phone is verified, whatever the flag", () => {
    expect(decidePhoneGate({ verified: true, needsDetails: true }, false)).toBe("publish");
  });

  it("asks for name + city before the phone step", () => {
    expect(decidePhoneGate({ verified: false, needsDetails: true }, true)).toBe("details");
  });

  it("shows the SMS step when the flag is on, else 'opens soon'", () => {
    expect(decidePhoneGate({ verified: false, needsDetails: false }, true)).toBe("verify");
    expect(decidePhoneGate({ verified: false, needsDetails: false }, false)).toBe("soon");
  });
});
