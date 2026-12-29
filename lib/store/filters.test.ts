import { describe, expect, it } from "vitest";
import { DAAM_PHONES } from "@/lib/mock/daam-catalog";
import { DAAM_STORE_SPECS } from "@/lib/mock/daam-store-specs";
import { DAAM_STORE_VARIANTS } from "@/lib/mock/daam-store-variants";
import {
  activeFilterCount,
  inPriceBand,
  matchesFilters,
  NO_FILTERS,
  parseFilters,
  parseLaunchDate,
  parseSort,
  phoneFacets,
  RAM_OPTIONS,
  sortPhones,
  toggle,
  writeFilters,
  type PhoneFacets,
  type StoreFilters,
} from "./filters";

const facets = (over: Partial<PhoneFacets> = {}): PhoneFacets => ({
  ram: [8],
  storage: [256],
  fiveG: false,
  launch: null,
  ...over,
});
const f = (over: Partial<StoreFilters> = {}): StoreFilters => ({ ...NO_FILTERS, ...over });

describe("price bands", () => {
  it.each([
    [29_999, "u30", true],
    [30_000, "u30", false],
    [30_000, "30-60", true],
    [59_999, "30-60", true],
    [60_000, "60-100", true],
    [199_999, "100-200", true],
    [200_000, "200p", true],
    [950_000, "200p", true],
    [0, "u30", false],
  ] as const)("%d in %s → %s", (price, band, want) => {
    expect(inPriceBand(price, band)).toBe(want);
  });
});

describe("matchesFilters", () => {
  const phone = { price: 75_000, facets: facets({ ram: [8, 12], storage: [256, 512] }) };

  it("no filters keeps every phone, even without facets", () => {
    expect(matchesFilters(phone, NO_FILTERS)).toBe(true);
    expect(matchesFilters({ price: 0 }, NO_FILTERS)).toBe(true);
  });

  it("price: any picked band", () => {
    expect(matchesFilters(phone, f({ price: ["60-100"] }))).toBe(true);
    expect(matchesFilters(phone, f({ price: ["u30", "200p"] }))).toBe(false);
    expect(matchesFilters(phone, f({ price: ["u30", "60-100"] }))).toBe(true);
  });

  it("RAM / storage: any variant matches; the top pill means that much or more", () => {
    expect(matchesFilters(phone, f({ ram: [12] }))).toBe(true);
    expect(matchesFilters(phone, f({ ram: [4, 6] }))).toBe(false);
    expect(matchesFilters(phone, f({ storage: [512] }))).toBe(true);
    expect(matchesFilters(phone, f({ storage: [128] }))).toBe(false);
    const big = { price: 500_000, facets: facets({ ram: [24], storage: [2048] }) };
    expect(matchesFilters(big, f({ ram: [16] }))).toBe(true);
    expect(matchesFilters(big, f({ storage: [1024] }))).toBe(true);
    expect(matchesFilters(big, f({ ram: [12] }))).toBe(false);
  });

  it("unknown RAM/storage/5G never matches a set filter", () => {
    const bare = { price: 40_000, facets: facets({ ram: [], storage: [] }) };
    expect(matchesFilters(bare, f({ ram: [8] }))).toBe(false);
    expect(matchesFilters(bare, f({ storage: [256] }))).toBe(false);
    expect(matchesFilters({ price: 40_000 }, f({ fiveG: true }))).toBe(false);
  });

  it("5G only, and all groups together", () => {
    const g5 = { price: 90_000, facets: facets({ fiveG: true }) };
    expect(matchesFilters(g5, f({ fiveG: true }))).toBe(true);
    expect(matchesFilters(phone, f({ fiveG: true }))).toBe(false);
    expect(
      matchesFilters(g5, f({ fiveG: true, price: ["60-100"], ram: [8], storage: [256] })),
    ).toBe(true);
    expect(matchesFilters(g5, f({ fiveG: true, price: ["60-100"], ram: [6] }))).toBe(false);
  });
});

describe("sortPhones", () => {
  const list = [
    { id: "a", price: 50_000, facets: facets({ launch: 20240300 }) },
    { id: "b", price: 0, facets: facets({ launch: null }) },
    { id: "c", price: 120_000, facets: facets({ launch: 20250910 }) },
    { id: "d", price: 20_000, facets: facets({ launch: 20240300 }) },
  ];
  const ids = (xs: { id: string }[]) => xs.map((x) => x.id).join("");

  it("default keeps the ranking", () => expect(ids(sortPhones(list, "default"))).toBe("abcd"));
  it("low puts unpriced last", () => expect(ids(sortPhones(list, "low"))).toBe("dacb"));
  it("high", () => expect(ids(sortPhones(list, "high"))).toBe("cadb"));
  it("new: newest first, ties keep order, unknown last", () =>
    expect(ids(sortPhones(list, "new"))).toBe("cadb"));
  it("does not mutate", () => {
    sortPhones(list, "low");
    expect(ids(list)).toBe("abcd");
  });
});

describe("URL query", () => {
  it("reads filters and drops unknown values", () => {
    const q = new URLSearchParams("price=30-60,bogus,u30&ram=8,7,16&rom=1tb,128&5g=1&sort=new");
    expect(parseFilters(q)).toEqual({
      price: ["u30", "30-60"],
      ram: [8, 16],
      storage: [128, 1024],
      fiveG: true,
    });
    expect(parseSort(q)).toBe("new");
    expect(parseSort(new URLSearchParams("sort=cheap"))).toBe("default");
    expect(parseFilters({ ram: ["6", "8"], "5g": "0" })).toEqual(f({ ram: [6] }));
  });

  it("writes only non-defaults and keeps other keys", () => {
    const cur = new URLSearchParams("q=pixel&brand=google&ram=4&sort=low");
    const out = writeFilters(cur, f({ price: ["200p"], storage: [512], fiveG: true }), "default");
    expect(out.toString()).toBe("q=pixel&brand=google&price=200p&rom=512&5g=1");
    expect(writeFilters(out, NO_FILTERS, "default").toString()).toBe("q=pixel&brand=google");
    expect(cur.toString()).toBe("q=pixel&brand=google&ram=4&sort=low");
  });

  it("round-trips", () => {
    const filters = f({ price: ["u30", "100-200"], ram: [6, 12], storage: [64], fiveG: true });
    const q = writeFilters(new URLSearchParams(), filters, "high");
    expect(parseFilters(q)).toEqual(filters);
    expect(parseSort(q)).toBe("high");
  });
});

describe("helpers", () => {
  it("toggle keeps option order", () => {
    expect(toggle([12], 4, RAM_OPTIONS)).toEqual([4, 12]);
    expect(toggle([4, 12], 4, RAM_OPTIONS)).toEqual([12]);
  });
  it("counts active filters", () => {
    expect(activeFilterCount(NO_FILTERS)).toBe(0);
    expect(activeFilterCount(f({ price: ["u30"], ram: [4, 6], fiveG: true }))).toBe(4);
  });
});

describe("parseLaunchDate", () => {
  it.each([
    ["2025-09-10", 20250910],
    ["12-12-2019", 20191212],
    ["2018", 20180000],
    ["2023, April", 20230400],
    ["2023, April 15", 20230415],
    ["2022, Jan", 20220100],
    ["2023, August. Released 2023, September", 20230800],
    ["Feburary, 2021", 20210200],
    ["Exp. announcement 2026, June", 20260600],
    ["Not announced yet", null],
    [undefined, null],
  ])("%s → %s", (raw, want) => {
    expect(parseLaunchDate(raw)).toBe(want);
  });
});

describe("phoneFacets", () => {
  it("joins variant rows, spec fields and the name", () => {
    expect(
      phoneFacets(
        "Galaxy S24 Ultra (12GB-1TB)",
        {
          ram: "12GB",
          storage: "256GB / 512GB",
          network: "3G, 4G/LTE, 5G",
          launch_date: "2024-01-17",
        },
        [{ ram: 12, storage: 256 }],
      ),
    ).toEqual({ ram: [12], storage: [256, 512, 1024], fiveG: true, launch: 20240117 });
  });

  it("states nothing it can't read", () => {
    expect(phoneFacets("Nokia 105", { network: "3G" })).toEqual({
      ram: [],
      storage: [],
      fiveG: false,
      launch: null,
    });
    expect(phoneFacets("Redmi Note 14 5G").fiveG).toBe(true);
  });

  // Feature phones (about half the stock) list "Standard" or MB sizes, so they have no RAM or
  // storage facet; every smartphone should.
  it("covers the in-stock smartphones", () => {
    const inStock = DAAM_PHONES.filter((p) => p.available && p.price >= 12_000);
    const all = inStock.map((p) =>
      phoneFacets(p.name, DAAM_STORE_SPECS[p.name], DAAM_STORE_VARIANTS[p.name]?.variants),
    );
    const share = (pick: (x: PhoneFacets) => boolean) =>
      all.filter(pick).length / Math.max(1, all.length);
    expect(all.length).toBeGreaterThan(150);
    expect(share((x) => x.ram.length > 0)).toBeGreaterThan(0.9);
    expect(share((x) => x.storage.length > 0)).toBeGreaterThan(0.9);
    expect(share((x) => x.launch !== null)).toBeGreaterThan(0.9);
    expect(all.some((x) => x.fiveG)).toBe(true);
    for (const x of all) {
      for (const r of x.ram) expect(r).toBeLessThan(32);
      for (const s of x.storage) expect(s).toBeGreaterThanOrEqual(1);
    }
  });
});

describe("launch dates and newest sort", () => {
  it("ignores impossible future launch years from the spec source", () => {
    expect(parseLaunchDate("2031-12-20")).toBeNull();
    expect(parseLaunchDate("2022-02-09")).toBe(20220209);
  });
  it("puts phones you can buy before sold-out ones when sorting by newest", () => {
    const list = [
      {
        id: "old-sold",
        price: 1,
        available: false,
        facets: { ram: [], storage: [], fiveG: false, launch: 20260101 },
      },
      {
        id: "new-ok",
        price: 1,
        available: true,
        facets: { ram: [], storage: [], fiveG: false, launch: 20250101 },
      },
    ];
    expect(sortPhones(list, "new").map((p) => p.id)).toEqual(["new-ok", "old-sold"]);
  });
});
