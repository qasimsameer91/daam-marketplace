import { describe, expect, it } from "vitest";
import { brands, listings, models, mockNow } from "@/lib/mock/marketplace";
import { filterListings } from "./browse";
import {
  brandsWithListings,
  countBrandListings,
  EMPTY_BROWSE_FILTERS,
  matchesBrand,
} from "./brand-counts";
import type { MockListing } from "@/lib/mock/marketplace";

const browseCount = (brand: string, patch = {}) =>
  filterListings(listings, { ...EMPTY_BROWSE_FILTERS, ...patch, brand }, mockNow, models).length;

describe("countBrandListings", () => {
  it("matches the browse brand filter for every brand", () => {
    for (const b of brands) {
      expect(countBrandListings(listings, b.slug)).toBe(browseCount(b.slug));
    }
  });
  it("counts Redmi and Poco under Xiaomi", () => {
    const own = listings.filter((l) => l.brand === "xiaomi").length;
    const children = listings.filter((l) => l.brand === "redmi" || l.brand === "poco").length;
    expect(children).toBeGreaterThan(0);
    expect(countBrandListings(listings, "xiaomi")).toBe(own + children);
    expect(countBrandListings(listings, "redmi")).toBe(
      listings.filter((l) => l.brand === "redmi").length,
    );
  });
  it("respects other active filters like the browse dropdown does", () => {
    const filters = { ...EMPTY_BROWSE_FILTERS, pta: "pta_approved", city: "lahore" };
    for (const slug of ["apple", "samsung", "xiaomi"]) {
      expect(countBrandListings(listings, slug, { filters, now: mockNow, aliases: models })).toBe(
        browseCount(slug, { pta: "pta_approved", city: "lahore" }),
      );
    }
  });
  it("returns 0 for a brand with no listings", () => {
    expect(countBrandListings(listings, "other")).toBe(0);
    expect(countBrandListings([] as MockListing[], "apple")).toBe(0);
  });
});

describe("matchesBrand", () => {
  it("only maps children to their parent", () => {
    expect(matchesBrand("poco", "xiaomi")).toBe(true);
    expect(matchesBrand("xiaomi", "poco")).toBe(false);
    expect(matchesBrand("apple", "samsung")).toBe(false);
  });
});

describe("brandsWithListings", () => {
  it("hides brands with zero listings and keeps order", () => {
    const shown = brandsWithListings(listings, brands);
    expect(shown.every((s) => s.count > 0)).toBe(true);
    expect(shown.some((s) => s.brand.slug === "other")).toBe(false);
    const order = brands.map((b) => b.slug).filter((s) => shown.some((x) => x.brand.slug === s));
    expect(shown.map((s) => s.brand.slug)).toEqual(order);
  });
});
