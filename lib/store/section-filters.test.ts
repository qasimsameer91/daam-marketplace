import { describe, expect, it } from "vitest";
import {
  activeSectionFilterCount,
  buildFacetGroups,
  matchesSectionFilters,
  parseSectionFilters,
  parseSectionSort,
  slugOption,
  sortSectionItems,
  writeSectionFilters,
  type FilterableItem,
} from "./section-filters";

const items: FilterableItem[] = [
  { price: 120_000, available: true, facets: { cpu: ["core-i5"], ram: ["16gb"] } },
  { price: 300_000, available: true, facets: { cpu: ["core-i7"], ram: ["16gb"] } },
  { price: 90_000, available: false, facets: { cpu: ["core-i5"], ram: ["8gb"] } },
];
const groups = buildFacetGroups(items, ["cpu", "ram", "screen"]);

describe("section filters", () => {
  it("builds groups only where an option can narrow the list", () => {
    expect(groups.map((g) => g.key)).toEqual(["cpu", "ram"]);
    expect(groups[0]!.options.map((o) => o.id)).toEqual(["core-i5", "core-i7"]);
  });

  it("round-trips through the URL and drops unknown ids", () => {
    const q = new URLSearchParams("price=u150,nope&cpu=core-i5,bad&sort=low");
    const f = parseSectionFilters(q, "laptops", groups);
    expect(f).toEqual({ price: ["u150"], facets: { cpu: ["core-i5"] } });
    expect(parseSectionSort(q)).toBe("low");
    expect(activeSectionFilterCount(f)).toBe(2);
    const out = writeSectionFilters(new URLSearchParams("q=hp"), groups, f, "low");
    expect(out.toString()).toBe("q=hp&price=u150&cpu=core-i5&sort=low");
  });

  it("matches OR within a facet and AND across facets", () => {
    const f = { price: [], facets: { cpu: ["core-i5", "core-i7"], ram: ["16gb"] } };
    expect(items.filter((i) => matchesSectionFilters(i, f, "laptops"))).toHaveLength(2);
    const cheap = { price: ["u150"], facets: {} };
    expect(items.filter((i) => matchesSectionFilters(i, cheap, "laptops"))).toHaveLength(2);
  });

  it("puts in-stock items first, then sorts by price", () => {
    expect(sortSectionItems(items, "high").map((i) => i.price)).toEqual([300_000, 120_000, 90_000]);
    expect(sortSectionItems(items, "low").map((i) => i.price)).toEqual([120_000, 300_000, 90_000]);
  });

  it("slugs option values", () => {
    expect(slugOption("Core Ultra 7")).toBe("core-ultra-7");
    expect(slugOption("80+ Gold")).toBe("80plus-gold");
  });
});
