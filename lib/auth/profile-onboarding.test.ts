import { describe, expect, it } from "vitest";
import { authPhoneToE164, needsOnboarding } from "./profile-onboarding";

describe("needsOnboarding", () => {
  it("is needed without a profile, name or city", () => {
    expect(needsOnboarding(null)).toBe(true);
    expect(needsOnboarding(undefined)).toBe(true);
    expect(needsOnboarding({ display_name: "", city_id: 1 })).toBe(true);
    expect(needsOnboarding({ display_name: "   ", city_id: 1 })).toBe(true);
    expect(needsOnboarding({ display_name: "Ayesha", city_id: null })).toBe(true);
  });

  it("is done with both", () => {
    expect(needsOnboarding({ display_name: "Ayesha", city_id: 2 })).toBe(false);
  });
});

describe("authPhoneToE164", () => {
  it("adds the + Supabase leaves off", () => {
    expect(authPhoneToE164("923001234567")).toBe("+923001234567");
    expect(authPhoneToE164("+923001234567")).toBe("+923001234567");
  });

  it("refuses non-Pakistani or empty numbers", () => {
    expect(authPhoneToE164("447911123456")).toBeNull();
    expect(authPhoneToE164("")).toBeNull();
    expect(authPhoneToE164(null)).toBeNull();
  });
});
