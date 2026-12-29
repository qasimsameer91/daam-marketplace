// @vitest-environment node
import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { DAAM_LEATHER_CASES } from "@/lib/mock/daam-leather-cases";
import { DAAM_LEATHER_SOURCES, LEATHER_SUPPLIER } from "@/lib/mock/daam-leather-sources";
import {
  LEATHER_BRAND_NAMES,
  LEATHER_PRICE_TIERS,
  colourHex,
  colourKey,
  daamPhoneHref,
  findLeatherCase,
  leatherAvailable,
  leatherCartId,
  leatherColours,
  leatherDaamPrice,
  leatherFacets,
  leatherFit,
  leatherHref,
  leatherImages,
  leatherModelGroups,
  leatherModelKey,
  leatherPriceRange,
  listLeatherCases,
  parseLeatherCartId,
  type StoreLeatherCase,
} from "@/lib/store/leather-cases";

const sample: StoreLeatherCase = {
  slug: "test-flip",
  name: "Test Flip Wallet",
  maker: "Maker",
  leather: "pu",
  style: "flip",
  fits: [
    {
      model: "iPhone 16 Pro Max",
      key: "iphone-16-pro-max",
      brand: "apple",
      colours: ["Black", "Brown"],
      price: 3500,
      available: true,
    },
    {
      model: "iPhone 9 Pro",
      key: "iphone-9-pro",
      brand: "apple",
      colours: ["Black"],
      price: 3000,
      available: true,
    },
    {
      model: "Galaxy S24 Ultra",
      key: "galaxy-s24-ultra",
      brand: "samsung",
      colours: ["Rose Gold"],
      price: 2500,
      available: false,
    },
  ],
};

describe("leatherDaamPrice (owner's rule)", () => {
  it("maps supplier prices to the three Daam prices", () => {
    expect(leatherDaamPrice(1200)).toBe(2500);
    expect(leatherDaamPrice(1500)).toBe(2500);
    expect(leatherDaamPrice(1501)).toBe(3000);
    expect(leatherDaamPrice(2000)).toBe(3000);
    expect(leatherDaamPrice(2001)).toBe(3500);
    expect(leatherDaamPrice(2500)).toBe(3500);
  });
  it("leaves out anything above Rs 2,500 and bad input", () => {
    expect(leatherDaamPrice(2501)).toBeNull();
    expect(leatherDaamPrice(4380)).toBeNull();
    expect(leatherDaamPrice(0)).toBeNull();
    expect(leatherDaamPrice(-5)).toBeNull();
    expect(leatherDaamPrice(Number.NaN)).toBeNull();
  });
  it("has exactly the owner's tiers", () => {
    expect(LEATHER_PRICE_TIERS).toEqual([2500, 3000, 3500]);
  });
});

describe("catalogue data", () => {
  it("has styles with fits, unique slugs and unique model keys per style", () => {
    expect(DAAM_LEATHER_CASES.length).toBeGreaterThan(5);
    const slugs = DAAM_LEATHER_CASES.map((c) => c.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const c of DAAM_LEATHER_CASES) {
      expect(c.fits.length).toBeGreaterThan(0);
      const keys = c.fits.map((f) => f.key);
      expect(new Set(keys).size).toBe(keys.length);
      for (const f of c.fits) {
        expect(f.key).toBe(leatherModelKey(f.model));
        expect(LEATHER_BRAND_NAMES[f.brand]).toBeTruthy();
      }
    }
  });

  it("prices every fit by the owner's rule from its supplier price", () => {
    for (const c of DAAM_LEATHER_CASES)
      for (const f of c.fits) {
        const src = DAAM_LEATHER_SOURCES[`${c.slug}|${f.key}`];
        expect(src, `${c.slug}|${f.key}`).toBeDefined();
        expect(src!.url.startsWith(`${LEATHER_SUPPLIER.site}/products/`)).toBe(true);
        expect(f.price).toBe(leatherDaamPrice(src!.price));
      }
  });

  it("keeps supplier prices and links out of the public data", () => {
    const text = JSON.stringify(DAAM_LEATHER_CASES);
    expect(text.toLowerCase()).not.toContain("clair");
    expect(text).not.toMatch(/"(source|url|cost)"/);
  });

  it("covers the focus phones", () => {
    const models = new Set(DAAM_LEATHER_CASES.flatMap((c) => c.fits.map((f) => f.model)));
    for (const m of [
      "iPhone 16 Pro Max",
      "iPhone 17 Pro Max",
      "Galaxy S24 Ultra",
      "Galaxy S25 Ultra",
    ])
      expect(models.has(m), m).toBe(true);
  });

  it("knows a swatch for every colour in the data", () => {
    for (const c of DAAM_LEATHER_CASES)
      for (const col of leatherColours(c)) expect(colourHex(col), col).not.toBeNull();
  });
});

describe("data access", () => {
  it("finds and lists", () => {
    expect(findLeatherCase("test-flip", [sample])?.name).toBe("Test Flip Wallet");
    expect(findLeatherCase("nope", [sample])).toBeUndefined();
    expect(findLeatherCase("x", [{ ...sample, slug: "x", fits: [] }])).toBeUndefined();
    expect(listLeatherCases([sample, { ...sample, slug: "empty", fits: [] }])).toHaveLength(1);
    expect(findLeatherCase(DAAM_LEATHER_CASES[0]!.slug)).toBeDefined();
  });

  it("builds links", () => {
    expect(leatherHref("a")).toBe("/store/cases/leather/a");
    expect(leatherHref("a", "iphone-16")).toBe("/store/cases/leather/a?model=iphone-16");
  });

  it("reads availability, fits, prices and colours", () => {
    expect(leatherAvailable(sample)).toBe(true);
    expect(leatherAvailable({ ...sample, fits: [{ ...sample.fits[2]! }] })).toBe(false);
    expect(leatherFit(sample, "galaxy-s24-ultra")?.model).toBe("Galaxy S24 Ultra");
    expect(leatherFit(sample, null)).toBeUndefined();
    // Out-of-stock models don't set the price range.
    expect(leatherPriceRange(sample)).toEqual({ min: 3000, max: 3500 });
    expect(leatherColours(sample)).toEqual(["Black", "Brown", "Rose Gold"]);
  });

  it("groups models by brand in natural order", () => {
    expect(leatherModelGroups(sample.fits)).toEqual([
      {
        brand: "apple",
        models: [
          { key: "iphone-9-pro", model: "iPhone 9 Pro" },
          { key: "iphone-16-pro-max", model: "iPhone 16 Pro Max" },
        ],
      },
      { brand: "samsung", models: [{ key: "galaxy-s24-ultra", model: "Galaxy S24 Ultra" }] },
    ]);
  });

  it("makes model keys and colour keys", () => {
    expect(leatherModelKey("Galaxy S24+")).toBe("galaxy-s24-plus");
    expect(leatherModelKey("iPhone 16 Pro Max")).toBe("iphone-16-pro-max");
    expect(colourKey("Rose Gold")).toBe("rose-gold");
    expect(colourHex("Unknown Colour")).toBeNull();
  });
});

describe("facets", () => {
  it("lists in-stock models, brands, colours and price tiers", () => {
    expect(leatherFacets(sample)).toEqual({
      brand: ["apple"],
      model: ["iphone-16-pro-max", "iphone-9-pro"],
      style: ["flip"],
      colour: ["black", "brown"],
      leather: ["pu"],
      tier: ["3500", "3000"],
    });
  });
});

describe("cart ids", () => {
  it("round-trips", () => {
    const id = leatherCartId("test-flip", "iphone-16-pro-max", "Rose Gold");
    expect(id).toBe("leather-test-flip|m:iphone-16-pro-max|c:rose-gold");
    expect(parseLeatherCartId(id)).toEqual({
      slug: "test-flip",
      modelKey: "iphone-16-pro-max",
      colour: "rose-gold",
    });
    expect(leatherCartId("a", "b")).toBe("leather-a|m:b");
    expect(parseLeatherCartId("leather-a|m:b")).toEqual({ slug: "a", modelKey: "b", colour: null });
  });
  it("ignores other cart lines", () => {
    expect(parseLeatherCartId("daam-12")).toBeNull();
    expect(parseLeatherCartId("laptop-x")).toBeNull();
  });
  it("gives different lines for different models and colours", () => {
    expect(leatherCartId("a", "m1", "Black")).not.toBe(leatherCartId("a", "m2", "Black"));
    expect(leatherCartId("a", "m1", "Black")).not.toBe(leatherCartId("a", "m1", "Brown"));
  });
});

describe("daamPhoneHref", () => {
  const phones = [
    { modelName: "Apple Iphone 17 Pro Max", href: "/store/a", unavailable: false },
    { modelName: "Samsung Galaxy S24 Ultra (12GB-1TB)", href: "/store/b", unavailable: true },
    { modelName: "Samsung Galaxy S24 Ultra (12GB-256GB)", href: "/store/c", unavailable: false },
    { modelName: "Samsung Galaxy A36 5G", href: "/store/d", unavailable: false },
    { modelName: "Samsung Galaxy S24 Plus", href: "/store/e", unavailable: false },
  ];
  it("matches store phone names loosely and prefers in-stock", () => {
    expect(daamPhoneHref("iPhone 17 Pro Max", phones)).toBe("/store/a");
    expect(daamPhoneHref("Galaxy S24 Ultra", phones)).toBe("/store/c");
    expect(daamPhoneHref("Galaxy A36", phones)).toBe("/store/d");
    expect(daamPhoneHref("Galaxy S24+", phones)).toBe("/store/e");
  });
  it("returns null when the store doesn't sell the phone", () => {
    expect(daamPhoneHref("Pixel 9", phones)).toBeNull();
    expect(daamPhoneHref("iPhone 17", phones)).toBeNull();
  });
});

describe("leatherImages", () => {
  it("is null until photos are wired, then returns the set", () => {
    expect(leatherImages("test-flip")).toBeNull();
    const set = { hero: "h.png", gallery: ["h.png"] };
    expect(leatherImages("test-flip", { "test-flip": set })).toBe(set);
  });
});
