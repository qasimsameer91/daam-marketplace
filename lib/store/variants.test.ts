import { describe, expect, it } from "vitest";
import { DAAM_PHONES } from "@/lib/mock/daam-catalog";
import { DAAM_COMING_SOON } from "@/lib/mock/daam-coming-soon";
import { DAAM_STORE_VARIANTS } from "@/lib/mock/daam-store-variants";
import {
  cartLineId,
  colorHexFor,
  familyName,
  matchPricedVariant,
  parseColors,
  parseNameVariant,
  parseRamSpec,
  parseStorageSpec,
  parseVariantLabel,
  variantKey,
  variantLabel,
  variantOptions,
  variantsFromSpec,
} from "./variants";

describe("parseRamSpec (physical RAM only)", () => {
  it.each([
    ["8GB", [8]],
    ["4GB (Upto 8GB)", [4]],
    ["16 GB (8GB + 8GB Extended)", [8]],
    ["8gb (4GB + 4GB )", [4]],
    ["6GB+12GB Extendable (Upto 18GB)", [6]],
    ["18GB RAM (6GB + 12GB Extended)", [6]],
    ["12GB RAM (4GB + 8GB Extended RAM)", [4]],
    ["8GB + (12GB Dynamic RAM)", [8]],
    ["(8+12)GB Extendable RAM", [8]],
    ["4GB RAM + 8GB Extendable RAM", [4]],
    ["8GB memory (4GB physical + 4GB virtual via Memory Fusion)", [4]],
    ["4/6 GB", [4, 6]],
    ["3GB RAM/4GB RAM/ 4GB RAM", [3, 4]],
    ["1 GB RAM - Galaxy J1 Nxt", [1]],
    ["512 MB RAM", [0.5]],
    ["16 GB LPDDR5X", [16]],
    ["Standard", []],
    ["32 MB", []],
    // Total or physical? Can't tell, so nothing.
    ["12GB RAM (8GB Extended)", []],
  ])("%s → %j", (raw, ram) => {
    expect(parseRamSpec(raw).ram).toEqual(ram);
  });

  it("reads explicit storage + RAM groups as pairs", () => {
    expect(parseRamSpec("128GB 6GB RAM 256GB 8GB RAM").pairs).toEqual([
      { ram: 6, storage: 128 },
      { ram: 8, storage: 256 },
    ]);
    expect(parseRamSpec("64GB 4GB RAM")).toEqual({ ram: [], pairs: [{ ram: 4, storage: 64 }] });
    expect(parseRamSpec("6 GB RAM or 32/64 GB 4 GB RAM")).toEqual({
      ram: [6],
      pairs: [
        { ram: 4, storage: 32 },
        { ram: 4, storage: 64 },
      ],
    });
  });
});

describe("parseStorageSpec", () => {
  it.each([
    ["64GB/128GB Storage", [64, 128]],
    ["256GB , 512GB ,1TB", [256, 512, 1024]],
    ["128/256/512/1TB", [128, 256, 512, 1024]],
    ["512GB/256GB", [256, 512]],
    ["64/256/512 GB", [64, 256, 512]],
    ["256/ 512 GB/ 1 TB", [256, 512, 1024]],
    ["64GB and 128GB", [64, 128]],
    ["64GB (Expandable ROM Capacity 2 TB)", [64]],
    ["8/128 GB", [128]],
    ["Standard", []],
    ["16 MB", []],
    ["4+6GB Expandable", []],
    ["34/64 GB", []],
    ["256GB/12GB", []],
  ])("%s → %j", (raw, storage) => {
    expect(parseStorageSpec(raw).storage).toEqual(storage);
  });
});

describe("parseVariantLabel (PriceOye variant names)", () => {
  it.each([
    ["64GB - 4GB RAM", { ram: 4, storage: 64 }],
    ["1TB-12GB", { ram: 12, storage: 1024 }],
    ["16GB-1TB", { ram: 16, storage: 1024 }],
    ["128GB-3GBram", { ram: 3, storage: 128 }],
    ["64GB", { ram: null, storage: 64 }],
    ["standard", null],
    ["only variant", null],
  ])("%s", (label, expected) => {
    expect(parseVariantLabel(label)).toEqual(expected);
  });
});

describe("variant in the phone name", () => {
  it("reads (RAM-storage) only", () => {
    expect(parseNameVariant("Samsung Galaxy S24 Ultra (12GB-1TB)")).toEqual({
      ram: 12,
      storage: 1024,
    });
    expect(parseNameVariant("Infinix Note 60 Pro (8GB-256GB)")).toEqual({ ram: 8, storage: 256 });
    expect(parseNameVariant("Nokia 125 (2024)")).toBeNull();
    expect(parseNameVariant("FAYWA F14 Pro (4 Sim)")).toBeNull();
    expect(familyName("Samsung Galaxy S24 Ultra (12GB-1TB)")).toBe("Samsung Galaxy S24 Ultra");
    expect(familyName("Nokia 125 (2024)")).toBe("Nokia 125 (2024)");
  });
});

describe("variantsFromSpec", () => {
  const labels = (ram?: string, storage?: string) =>
    variantsFromSpec(ram, storage).map(variantLabel);

  it("pairs one RAM size with each storage size", () => {
    expect(labels("8GB", "256GB / 512GB")).toEqual(["8GB / 256GB", "8GB / 512GB"]);
    expect(labels("12GB", "256GB , 512GB ,1TB , 2TB")).toEqual([
      "12GB / 256GB",
      "12GB / 512GB",
      "12GB / 1TB",
      "12GB / 2TB",
    ]);
    expect(labels("4GB (Upto 8GB)", "64GB/128GB Storage")).toEqual(["4GB / 64GB", "4GB / 128GB"]);
  });

  it("pairs each RAM size with one storage size", () => {
    expect(labels("4/6 GB", "128GB")).toEqual(["4GB / 128GB", "6GB / 128GB"]);
  });

  it("doesn't guess which RAM goes with which storage", () => {
    expect(labels("6GB / 8GB", "128GB / 256GB")).toEqual(["128GB", "256GB"]);
  });

  it("gives nothing for feature phones", () => {
    expect(labels("Standard", "Standard")).toEqual([]);
    expect(labels("4 MB", "4 MB")).toEqual([]);
  });
});

describe("matchPricedVariant (which variant the store price belongs to)", () => {
  it("uses the variant named in the phone name", () => {
    const vs = [
      { ram: 12, storage: 256, market: 314999 },
      { ram: 12, storage: 1024, market: 355999 },
    ];
    expect(matchPricedVariant("Samsung Galaxy S24 Ultra (12GB-1TB)", vs)).toBe("12-1024");
  });

  it("otherwise uses the cheapest market price", () => {
    const vs = [
      { ram: 12, storage: 256, market: 366999 },
      { ram: 12, storage: 512, market: 325999 },
    ];
    expect(matchPricedVariant("Samsung Galaxy Z Fold 5", vs)).toBe("12-512");
  });

  it("falls back to the smallest variant when a market price is missing", () => {
    const vs = [
      { ram: 8, storage: 512 },
      { ram: 8, storage: 256, market: 200000 },
      { ram: 12, storage: 256 },
    ];
    expect(matchPricedVariant("Phone X", vs)).toBe("8-256");
  });

  it("is null without variants", () => {
    expect(matchPricedVariant("Phone X", [])).toBeNull();
  });
});

describe("colours", () => {
  it("splits, trims and drops Grey/Gray duplicates", () => {
    expect(parseColors("Black, White, Sage, Lavender, Mist Blue")).toEqual([
      "Black",
      "White",
      "Sage",
      "Lavender",
      "Mist Blue",
    ]);
    expect(parseColors("Red, Gray, Blue, Grey")).toEqual(["Red", "Gray", "Blue"]);
    expect(parseColors(undefined)).toEqual([]);
  });

  it("maps common colour words to a swatch", () => {
    expect(colorHexFor("Midnight Black")).toBe(colorHexFor("Black"));
    expect(colorHexFor("Blue Black")).toBe(colorHexFor("Black"));
    expect(colorHexFor("Peach Pink")).toBe(colorHexFor("Pink"));
    expect(colorHexFor("Rose Gold")).not.toBe(colorHexFor("Gold"));
    expect(colorHexFor("Powehi")).toBeNull();
  });
});

describe("product page options", () => {
  it("marks the priced variant and links in-stock sibling listings", () => {
    const opts = variantOptions(
      {
        variants: [
          { ram: 12, storage: 256, sibling: "S24 Ultra (12GB-256GB)" },
          { ram: 12, storage: 512 },
          { ram: 12, storage: 1024, sibling: "S24 Ultra (12GB-1TB)" },
        ],
        priced: "12-512",
      },
      (name) => (name.includes("1TB") ? "/store/s24-ultra-1tb-abc" : null),
    );
    expect(opts).toEqual([
      { key: "12-256", label: "12GB / 256GB", priced: false, href: null },
      { key: "12-512", label: "12GB / 512GB", priced: true, href: null },
      { key: "12-1024", label: "12GB / 1TB", priced: false, href: "/store/s24-ultra-1tb-abc" },
    ]);
    expect(variantOptions(undefined, () => null)).toEqual([]);
  });

  it("makes one cart line per phone + variant + colour", () => {
    expect(cartLineId("daam-1")).toBe("daam-1");
    expect(cartLineId("daam-1", "8-256", "Mist Blue")).toBe("daam-1|v:8-256|c:mistblue");
    expect(cartLineId("daam-1", "8-256", "Mist Blue")).not.toBe(
      cartLineId("daam-1", "8-512", "Mist Blue"),
    );
  });
});

describe("generated store variant data", () => {
  const names = new Set([
    ...DAAM_PHONES.map((p) => p.name),
    ...DAAM_COMING_SOON.map((p) => p.name),
  ]);

  it("only has store phones, sane sizes, a real priced variant and real siblings", () => {
    for (const [name, data] of Object.entries(DAAM_STORE_VARIANTS)) {
      expect(names.has(name), name).toBe(true);
      const keys = (data.variants ?? []).map(variantKey);
      expect(new Set(keys).size, name).toBe(keys.length);
      if (data.variants?.length) expect(keys, name).toContain(data.priced);
      for (const v of data.variants ?? []) {
        expect(v.ram === null || v.storage > v.ram, name).toBe(true);
        if (v.sibling) expect(names.has(v.sibling), v.sibling).toBe(true);
      }
      for (const c of data.colors ?? []) {
        expect(c.name.trim(), name).toBe(c.name);
        if (c.hex) expect(c.hex).toMatch(/^#[0-9A-F]{6}$/i);
      }
    }
  });

  it("covers the in-stock smartphones", () => {
    const inStock = DAAM_PHONES.filter((p) => p.available);
    const withColors = inStock.filter((p) => DAAM_STORE_VARIANTS[p.name]?.colors?.length);
    expect(withColors.length).toBeGreaterThan(400);
    expect(DAAM_STORE_VARIANTS["Apple Iphone 17"]?.variants?.map(variantLabel)).toEqual([
      "8GB / 256GB",
      "8GB / 512GB",
    ]);
  });
});
