import { describe, expect, it } from "vitest";
import { demoPartListings } from "@/lib/mock/part-listings";
import { checkPartDetails, findAccessory, isValidPartPrice } from "./part-listing";
import { cleanPartFilters, countBy, filterParts, inPriceBand } from "./part-browse";

describe("cleanPartFilters", () => {
  it("drops unknown values and defaults to newest", () => {
    expect(
      cleanPartFilters({ category: "earbuds", condition: "x", city: "Lahore!", price: "free" }),
    ).toEqual({ category: "", condition: "", city: "ahore", price: "", sort: "newest" });
    expect(cleanPartFilters({ category: "gpu", sort: "low" })).toMatchObject({
      category: "gpu",
      sort: "low",
    });
  });
});

describe("inPriceBand", () => {
  it("uses [min, max) bands and ignores unknown bands", () => {
    expect(inPriceBand(24_999, "under_25k")).toBe(true);
    expect(inPriceBand(25_000, "under_25k")).toBe(false);
    expect(inPriceBand(25_000, "25k_75k")).toBe(true);
    expect(inPriceBand(500_000, "over_150k")).toBe(true);
    expect(inPriceBand(1, "nope")).toBe(true);
  });
});

describe("filterParts", () => {
  it("filters by category, condition, city and price", () => {
    expect(filterParts(demoPartListings, { category: "gpu" }).map((p) => p.id)).toEqual([
      "demo-part-1",
      "demo-part-2",
    ]);
    expect(
      filterParts(demoPartListings, { city: "lahore", price: "under_25k" }).map((p) => p.id),
    ).toEqual(["demo-part-4", "demo-part-7"]);
    expect(filterParts(demoPartListings, { condition: "new_sealed" })).toHaveLength(1);
  });

  it("sorts newest first, or by price", () => {
    const all = filterParts(demoPartListings, {});
    expect(all[0]?.id).toBe("demo-part-1");
    const low = filterParts(demoPartListings, { sort: "low" }).map((p) => p.pricePkr);
    expect(low).toEqual([...low].sort((a, b) => a - b));
    const high = filterParts(demoPartListings, { sort: "high" }).map((p) => p.pricePkr);
    expect(high).toEqual([...high].sort((a, b) => b - a));
  });

  it("does not change the input order", () => {
    const before = demoPartListings.map((p) => p.id);
    filterParts(demoPartListings, { sort: "high" });
    expect(demoPartListings.map((p) => p.id)).toEqual(before);
  });

  it("counts per value with the other filters kept", () => {
    const counts = countBy(demoPartListings, { city: "lahore" }, "category", ["gpu", "ram"]);
    expect(counts).toEqual({ gpu: 1, ram: 1 });
  });
});

describe("demo part listings", () => {
  it("are all marked as samples and follow the part rules", () => {
    for (const p of demoPartListings) {
      expect(p.isDemo).toBe(true);
      expect(checkPartDetails(p)).toEqual([]);
      expect(findAccessory(p.brand, p.model)).toBeNull();
      expect(isValidPartPrice(p.pricePkr)).toBe(true);
    }
    expect(new Set(demoPartListings.map((p) => p.id)).size).toBe(demoPartListings.length);
  });
});
