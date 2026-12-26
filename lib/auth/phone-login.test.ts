import { describe, expect, it } from "vitest";
import {
  cleanOtp,
  isCompleteOtp,
  parseLoginPhone,
  retryAfterSeconds,
  toAsciiDigits,
} from "./phone-login";

describe("parseLoginPhone", () => {
  it("normalises Pakistani mobiles to E.164", () => {
    expect(parseLoginPhone("03001234567")).toBe("+923001234567");
    expect(parseLoginPhone("0300 1234567")).toBe("+923001234567");
    expect(parseLoginPhone("+92 300 123-4567")).toBe("+923001234567");
    expect(parseLoginPhone(" (0321) 765 4321 ")).toBe("+923217654321");
  });

  it("accepts Urdu and Arabic-Indic digits", () => {
    expect(parseLoginPhone("۰۳۰۰۱۲۳۴۵۶۷")).toBe("+923001234567");
    expect(parseLoginPhone("+٩٢ ٣٠٠ ١٢٣٤٥٦٧")).toBe("+923001234567");
  });

  it("rejects everything else", () => {
    for (const raw of ["", "0421234567", "0300123456", "+447911123456", "923001234567", "abc"]) {
      expect(parseLoginPhone(raw)).toBeNull();
    }
  });
});

describe("OTP input", () => {
  it("keeps 6 ASCII digits", () => {
    expect(cleanOtp("12 34-56")).toBe("123456");
    expect(cleanOtp("۱۲۳۴۵۶۷۸")).toBe("123456");
    expect(cleanOtp("abc")).toBe("");
    expect(toAsciiDigits("٠١٢٣٤٥٦٧٨٩")).toBe("0123456789");
  });

  it("checks completeness", () => {
    expect(isCompleteOtp("123456")).toBe(true);
    expect(isCompleteOtp("12345")).toBe(false);
    expect(isCompleteOtp("1234567")).toBe(false);
    expect(isCompleteOtp("12345a")).toBe(false);
  });
});

describe("retryAfterSeconds", () => {
  it("reads Supabase's wait message", () => {
    expect(
      retryAfterSeconds("For security purposes, you can only request this after 42 seconds."),
    ).toBe(42);
    expect(retryAfterSeconds("after 1 second")).toBe(1);
  });

  it("returns null when there is no usable number", () => {
    expect(retryAfterSeconds(undefined)).toBeNull();
    expect(retryAfterSeconds("Too many requests")).toBeNull();
    expect(retryAfterSeconds("after 0 seconds")).toBeNull();
    expect(retryAfterSeconds("after 99999 seconds")).toBeNull();
  });
});
