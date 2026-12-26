import { describe, expect, it } from "vitest";
import { onboardingSchema, sendCodeSchema, verifyCodeSchema } from "./user-auth";

describe("user auth schemas", () => {
  it("normalises the phone", () => {
    expect(sendCodeSchema.parse({ phone: "0300 1234567" }).phone).toBe("+923001234567");
    expect(sendCodeSchema.safeParse({ phone: "12345" }).success).toBe(false);
  });

  it("accepts a 6-digit code only", () => {
    expect(verifyCodeSchema.parse({ phone: "03001234567", code: "۱۲۳۴۵۶" }).code).toBe("123456");
    expect(verifyCodeSchema.safeParse({ phone: "03001234567", code: "12345" }).success).toBe(false);
    expect(verifyCodeSchema.safeParse({ phone: "03001234567", code: "12345x" }).success).toBe(
      false,
    );
  });

  it("checks the onboarding name and city", () => {
    expect(onboardingSchema.parse({ displayName: "  Ayesha   K ", cityId: 3 })).toEqual({
      displayName: "Ayesha K",
      cityId: 3,
    });
    expect(onboardingSchema.safeParse({ displayName: "عائشہ", cityId: null }).success).toBe(true);
    expect(onboardingSchema.safeParse({ displayName: "A", cityId: 1 }).success).toBe(false);
    expect(onboardingSchema.safeParse({ displayName: "x".repeat(41), cityId: 1 }).success).toBe(
      false,
    );
    expect(onboardingSchema.safeParse({ displayName: "<b>hi</b>", cityId: 1 }).success).toBe(false);
    expect(onboardingSchema.safeParse({ displayName: "Ayesha", cityId: 0 }).success).toBe(false);
    expect(onboardingSchema.safeParse({ displayName: "Ayesha", cityId: 1.5 }).success).toBe(false);
  });
});
