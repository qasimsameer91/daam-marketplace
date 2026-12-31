import { describe, expect, it } from "vitest";
import { formatPKR, formatPKRShort, isPriceKnown } from "./pricing";

describe("formatPKR", () => {
  it("formats integer rupees with grouping", () => {
    expect(formatPKR(125000)).toBe("Rs 125,000");
    expect(formatPKR(999)).toBe("Rs 999");
    expect(formatPKR(1234567)).toBe("Rs 1,234,567");
    expect(formatPKR(0)).toBe("Rs 0");
  });
  it("rounds and keeps the sign", () => {
    expect(formatPKR(85000.6)).toBe("Rs 85,001");
    expect(formatPKR(-5000)).toBe("-Rs 5,000");
  });
  it("rejects non-finite amounts", () => {
    expect(() => formatPKR(Number.NaN)).toThrow(RangeError);
  });
});

describe("formatPKRShort", () => {
  it("uses lac from 1 lac upwards", () => {
    expect(formatPKRShort(125000)).toBe("Rs 1.25 lac");
    expect(formatPKRShort(100000)).toBe("Rs 1 lac");
    expect(formatPKRShort(250000)).toBe("Rs 2.5 lac");
  });
  it("keeps the full figure below 1 lac", () => {
    expect(formatPKRShort(85000)).toBe("Rs 85,000");
  });
});

describe("isPriceKnown", () => {
  it("treats 0 as not announced", () => {
    expect(isPriceKnown(0)).toBe(false);
    expect(isPriceKnown(37995)).toBe(true);
  });
});
