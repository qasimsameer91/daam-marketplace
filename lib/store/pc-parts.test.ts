import { describe, expect, it } from "vitest";
import { DAAM_PC_PARTS } from "@/lib/mock/daam-pc-parts";
import { brandKey, findPart, isPartCategory, listParts, PART_CATEGORIES } from "./pc-parts";

describe("pc parts", () => {
  it("has unique slugs, integer prices and a known category for every item", () => {
    expect(new Set(DAAM_PC_PARTS.map((p) => p.slug)).size).toBe(DAAM_PC_PARTS.length);
    for (const p of DAAM_PC_PARTS) {
      expect(Number.isInteger(p.price)).toBe(true);
      expect(p.price).toBeGreaterThan(0);
      expect(PART_CATEGORIES).toContain(p.category);
    }
  });
  it("filters by category and brand, and sorts by price", () => {
    const gpus = listParts("gpu", "all", "low");
    expect(gpus.length).toBeGreaterThan(0);
    expect(gpus.every((p) => p.category === "gpu")).toBe(true);
    for (let i = 1; i < gpus.length; i++)
      expect(gpus[i]!.price).toBeGreaterThanOrEqual(gpus[i - 1]!.price);
    const brand = brandKey(gpus[0]!.brand);
    expect(listParts("gpu", brand, "default").every((p) => brandKey(p.brand) === brand)).toBe(true);
  });
  it("finds parts and rejects unknown categories", () => {
    expect(findPart(DAAM_PC_PARTS[0]!.slug)).toBe(DAAM_PC_PARTS[0]);
    expect(isPartCategory("gpu")).toBe(true);
    expect(isPartCategory("toaster")).toBe(false);
  });
});
