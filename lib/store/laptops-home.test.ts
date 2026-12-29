import { describe, expect, it } from "vitest";
import { DAAM_LAPTOPS, type StoreLaptop } from "@/lib/mock/daam-laptops";
import { BRAND_NAMES } from "./laptops";
import {
  LAPTOP_DOORS,
  countForQuery,
  featuredLaptops,
  laptopBrandCounts,
  laptopGridHref,
  laptopValueScore,
  nameMatchesBrand,
  shortLaptopName,
} from "./laptops-home";
import { LAPTOP_FACET_ORDER, laptopFacets, laptopOptionLabels } from "./section-facets";
import { buildFacetGroups } from "./section-filters";

function laptop(over: Partial<StoreLaptop>): StoreLaptop {
  return {
    slug: "x",
    name: "HP ProBook 440 G11 Ultra 5 125U (16GB RAM - 512GB SSD)",
    brand: "hp",
    series: null,
    price: 200_000,
    available: true,
    processor: "Intel Core Ultra 5 125U",
    ram: "16GB",
    storage: "512 GB",
    display: "14 inch",
    gpu: "Intel Graphics",
    os: null,
    weight: null,
    colours: [],
    ...over,
  };
}

describe("laptopValueScore", () => {
  it("scores spec points per lakh", () => {
    // Core Ultra 5 (3.5) + 16GB (2) + 512GB (1) = 6.5 points at Rs 2 lac
    expect(laptopValueScore(laptop({}))).toBeCloseTo(3.25);
    // a dedicated card adds 2 points
    expect(laptopValueScore(laptop({ gpu: "NVIDIA RTX 4050 6GB" }))).toBeCloseTo(4.25);
  });
  it("never scores what it can't read or what can't be bought", () => {
    expect(laptopValueScore(laptop({ processor: null }))).toBeNull();
    expect(laptopValueScore(laptop({ ram: null }))).toBeNull();
    expect(laptopValueScore(laptop({ storage: "SSD" }))).toBeNull();
    expect(laptopValueScore(laptop({ available: false }))).toBeNull();
  });
  it("caps RAM and storage so a huge drive doesn't win alone", () => {
    const big = laptopValueScore(laptop({ ram: "64GB", storage: "4TB" }))!;
    const capped = laptopValueScore(laptop({ ram: "32GB", storage: "1TB" }))!;
    expect(big).toBeCloseTo(capped);
  });
});

describe("featuredLaptops", () => {
  it("picks one laptop per brand first, best value first", () => {
    const list = [
      laptop({ slug: "hp-a", price: 300_000 }),
      laptop({ slug: "hp-b", price: 150_000 }),
      laptop({ slug: "dell-a", brand: "dell", name: "Dell 15 Core i5", price: 250_000 }),
      laptop({ slug: "acer-a", brand: "acer", name: "Acer Aspire 5", price: 400_000 }),
    ];
    expect(featuredLaptops(list, BRAND_NAMES, 3).map((l) => l.slug)).toEqual([
      "hp-b",
      "dell-a",
      "acer-a",
    ]);
    // fewer brands than slots: the next best fill in
    expect(featuredLaptops(list, BRAND_NAMES, 4).map((l) => l.slug)).toEqual([
      "hp-b",
      "dell-a",
      "acer-a",
      "hp-a",
    ]);
  });
  it("prefers a laptop with a photo when its value is close", () => {
    const list = [
      laptop({ slug: "best", price: 200_000 }),
      laptop({ slug: "close", price: 220_000 }), // ~9% lower score
      laptop({ slug: "far", price: 300_000 }), // ~33% lower score
    ];
    const photo = (slugs: string[]) => (slug: string) => slugs.includes(slug);
    expect(featuredLaptops(list, BRAND_NAMES, 1, photo(["close"]))[0]!.slug).toBe("close");
    expect(featuredLaptops(list, BRAND_NAMES, 1, photo(["far"]))[0]!.slug).toBe("best");
    expect(featuredLaptops(list, BRAND_NAMES, 1)[0]!.slug).toBe("best");
  });
  it("skips rows whose name doesn't match their brand", () => {
    const wrong = laptop({ slug: "w", brand: "lenovo", name: "HP Victus 15", price: 50_000 });
    expect(nameMatchesBrand(wrong, "Lenovo")).toBe(false);
    expect(featuredLaptops([wrong], BRAND_NAMES)).toEqual([]);
  });
  it("on the real catalogue: 5 in-stock laptops from 5 different brands", () => {
    const picks = featuredLaptops(DAAM_LAPTOPS, BRAND_NAMES);
    expect(picks).toHaveLength(5);
    expect(picks.every((l) => l.available && l.price > 0)).toBe(true);
    expect(new Set(picks.map((l) => l.brand)).size).toBe(5);
  });
});

describe("shortLaptopName", () => {
  const short = (name: string, brand = "hp") =>
    shortLaptopName(laptop({ name, brand }), BRAND_NAMES[brand]!);
  it("keeps brand + model, drops CPU, memory and store codes", () => {
    expect(
      short("Lenovo ThinkPad E14 Gen 7 Core Ultra 5 225U (8GB RAM - 512GB SSD)", "lenovo"),
    ).toBe("Lenovo ThinkPad E14");
    expect(short("HP VICTUS 15-FA2104TX Ci7 13TH GEN 13620H (16GB - 512GB SSD) RTX 4050 6GB")).toBe(
      "HP Victus",
    );
    expect(short("Acer Swift Go 14 AI (SFG14-75-70XB) Copilot + PC", "acer")).toBe(
      "Acer Swift Go 14",
    );
    expect(short("Apple MacBook Air 13.6 inches M5 Chip (16GB-512GB SSD)", "apple")).toBe(
      "Apple MacBook Air",
    );
    expect(short("LENOVO LEGION PRO 5 Ci9-14900HX (32GB-1TB SSD) RTX 4070 8GB", "lenovo")).toBe(
      "Lenovo Legion Pro 5",
    );
    expect(short("HP Notebook 15 FC0843au 15.6 Inches AMD Ryzen 5 7530U")).toBe("HP 15");
  });
});

describe("laptopBrandCounts", () => {
  it("lists brands with stock, most first", () => {
    const list = [
      laptop({ brand: "dell" }),
      laptop({ brand: "hp" }),
      laptop({ brand: "hp" }),
      laptop({ brand: "msi", available: false }),
    ];
    expect(laptopBrandCounts(list, BRAND_NAMES)).toEqual([
      { slug: "hp", name: "HP", inStock: 2 },
      { slug: "dell", name: "Dell", inStock: 1 },
    ]);
  });
});

describe("Find yours doors", () => {
  const items = DAAM_LAPTOPS.map((l) => ({
    price: l.price,
    available: l.available,
    facets: laptopFacets(l),
  }));
  const groups = buildFacetGroups(
    items,
    ["brand", "cpu", "ram", "storage", "screen", "gpu"],
    { ...laptopOptionLabels(DAAM_LAPTOPS), brand: BRAND_NAMES },
    LAPTOP_FACET_ORDER,
  );
  it("every door leads to in-stock laptops on the real catalogue", () => {
    for (const d of LAPTOP_DOORS) expect(countForQuery(items, groups, d.query)).toBeGreaterThan(0);
  });
  it("gaming counts only dedicated graphics; best prices counts all in stock", () => {
    const inStock = items.filter((i) => i.available).length;
    expect(countForQuery(items, groups, "sort=low")).toBe(inStock);
    const gaming = countForQuery(items, groups, "gpu=dedicated");
    expect(gaming).toBe(
      items.filter((i) => i.available && i.facets.gpu?.[0] === "dedicated").length,
    );
  });
  it("builds grid links with the anchor", () => {
    expect(laptopGridHref("gpu=dedicated")).toBe("/store/laptops?gpu=dedicated#all-laptops");
    expect(laptopGridHref("")).toBe("/store/laptops#all-laptops");
  });
});
