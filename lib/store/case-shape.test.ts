import { describe, expect, it } from "vitest";
import { caseShape, lensCount, parseDimensions } from "./case-shape";

describe("case shape", () => {
  it("reads phone dimensions in any order and rejects odd values", () => {
    expect(parseDimensions("157.4 x 75.8 x 7.6 mm")).toEqual({ height: 157.4, width: 75.8 });
    expect(parseDimensions("75.8 x 157.4 x 7.6 mm")).toEqual({ height: 157.4, width: 75.8 });
    expect(parseDimensions("540 x 940")).toBeNull();
    expect(parseDimensions(undefined)).toBeNull();
  });
  it("counts lenses from the main camera line", () => {
    expect(lensCount("50 MP + 10 MP + 12 MP")).toBe(3);
    expect(lensCount("13 MP")).toBe(1);
    expect(lensCount("48 MP Triple camera")).toBe(3);
    expect(lensCount("48 + 48 + 48 MP")).toBe(3);
    expect(lensCount(undefined)).toBe(2);
  });
  it("falls back to a typical phone when the specs have no size", () => {
    const s = caseShape("oppo", undefined);
    expect(s.fromSpecs).toBe(false);
    expect(s.height / s.width).toBeGreaterThan(2);
  });
});
