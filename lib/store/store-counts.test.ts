import { describe, expect, it } from "vitest";
import { daamListings } from "@/lib/mock/marketplace";
import { storeCounts } from "@/lib/store/store-counts";

describe("storeCounts", () => {
  it("counts every phone and the ones in stock", () => {
    expect(storeCounts([{ available: true }, { available: false }, { available: true }])).toEqual({
      total: 3,
      inStock: 2,
    });
    expect(storeCounts([])).toEqual({ total: 0, inStock: 0 });
  });

  it("matches the store catalogue (in stock = not unavailable)", () => {
    const counts = storeCounts(daamListings.map((l) => ({ available: !l.unavailable })));
    expect(counts.total).toBe(daamListings.length);
    expect(counts.inStock).toBe(daamListings.filter((l) => !l.unavailable).length);
    expect(counts.inStock).toBeLessThanOrEqual(counts.total);
  });
});
