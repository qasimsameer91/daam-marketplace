import { describe, expect, it } from "vitest";
import {
  authPhoneToE164,
  memberDetails,
  needsOnboarding,
  readMemberMetadata,
  suggestedMemberName,
} from "./profile-onboarding";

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

describe("member metadata", () => {
  it("reads Daam's own keys, cleaned", () => {
    expect(readMemberMetadata({ daam_name: "  Ayesha   K ", daam_city_id: 3 })).toEqual({
      name: "Ayesha K",
      cityId: 3,
    });
    expect(readMemberMetadata({ daam_city_id: "7" })).toEqual({ name: "", cityId: 7 });
    expect(readMemberMetadata({ daam_city_id: -1, daam_name: 5 })).toEqual({
      name: "",
      cityId: null,
    });
    expect(readMemberMetadata(null)).toEqual({ name: "", cityId: null });
  });

  it("only suggests Google's name, never saves it", () => {
    expect(suggestedMemberName({ full_name: "Ayesha Khan", name: "A" })).toBe("Ayesha Khan");
    expect(suggestedMemberName({ name: "Bilal" })).toBe("Bilal");
    expect(suggestedMemberName({ full_name: "<script>" })).toBe("");
    expect(readMemberMetadata({ full_name: "Ayesha Khan" }).name).toBe("");
  });

  it("prefers profile columns, then metadata, and needs both name and city", () => {
    expect(memberDetails({ daam_name: "Meta", daam_city_id: 2 }, null)).toEqual({
      displayName: "Meta",
      cityId: 2,
      needsOnboarding: false,
    });
    expect(
      memberDetails({ daam_name: "Meta", daam_city_id: 2 }, { display_name: "Row", city_id: 5 }),
    ).toEqual({ displayName: "Row", cityId: 5, needsOnboarding: false });
    expect(memberDetails({ full_name: "Google" }, null).needsOnboarding).toBe(true);
    expect(memberDetails({ daam_name: "Meta" }, null).needsOnboarding).toBe(true);
  });
});
