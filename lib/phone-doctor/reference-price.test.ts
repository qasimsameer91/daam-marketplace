import { describe, expect, it } from "vitest";
import {
  buildPriceIndex,
  candidateNames,
  lookupReferencePrice,
  priceKey,
  variantStorage,
  type PricedPhone,
} from "./reference-price";

const PHONES: PricedPhone[] = [
  { name: "Samsung Galaxy S24 Ultra (12GB-1TB)", price: 450_000, source: "daam_store" },
  { name: "Samsung Galaxy S24 Ultra (12GB-256GB)", price: 330_000, source: "daam_store" },
  { name: "Samsung Galaxy S24 Ultra", price: 340_000, source: "daam_store" },
  { name: "Samsung Galaxy S23+", price: 250_000, source: "daam_store" },
  { name: "Xiaomi Redmi Note 13", price: 55_000, source: "daam_store" },
  { name: "Apple iPhone 15 (256GB)", price: 300_000, source: "daam_store" },
  { name: "Apple iPhone 15 (128GB)", price: 270_000, source: "daam_store" },
  { name: "Oppo Reno12", price: 172_499, source: "coming_soon" },
  { name: "Oppo Reno12", price: 160_000, source: "daam_store" },
  { name: "Realme C31", price: null, source: "coming_soon" },
  { name: "Vivo Y05", price: 43_495, source: "daam_store" },
  { name: "Vivo Y05", price: 41_000, source: "daam_store" },
];

const index = buildPriceIndex(PHONES);

describe("priceKey / variantStorage", () => {
  it("normalises names", () => {
    expect(priceKey("Samsung Galaxy S23+")).toBe("samsunggalaxys23plus");
    expect(priceKey("Galaxy S24 Ultra (12GB-256GB)")).toBe("galaxys24ultra");
    expect(priceKey("  iPhone 15 Pro-Max ")).toBe("iphone15promax");
  });

  it("reads the storage from a bracketed variant", () => {
    expect(variantStorage("Galaxy S24 Ultra (12GB-256GB)")).toBe(256);
    expect(variantStorage("Galaxy S24 Ultra (12GB-1TB)")).toBe(1024);
    expect(variantStorage("iPhone 15 (128GB)")).toBe(128);
    expect(variantStorage("Galaxy S24 Ultra")).toBeNull();
    expect(variantStorage("Galaxy S24 (Dual SIM)")).toBeNull();
  });
});

describe("candidateNames", () => {
  it("adds the brand, its first word and the parent brand", () => {
    expect(candidateNames({ name: "Pixel 8", brandName: "Google Pixel" })).toEqual([
      "Google Pixel Pixel 8",
      "Google Pixel 8",
      "Pixel 8",
    ]);
    expect(
      candidateNames({ name: "Redmi Note 13", brandName: "Redmi", parentBrandName: "Xiaomi" }),
    ).toEqual(["Redmi Redmi Note 13", "Xiaomi Redmi Note 13", "Redmi Note 13"]);
  });
});

describe("lookupReferencePrice", () => {
  const look = (name: string, brandName: string, storage: number | null, parent?: string) =>
    lookupReferencePrice(
      index,
      candidateNames({ name, brandName, parentBrandName: parent }),
      storage,
    );

  it("matches catalogue names without the brand", () => {
    expect(look("Galaxy S23+", "Samsung", null)).toEqual({
      amount: 250_000,
      source: "daam_store",
      variantMatched: false,
    });
  });

  it("matches sub-brands through the parent brand", () => {
    expect(look("Redmi Note 13", "Redmi", null, "Xiaomi")?.amount).toBe(55_000);
  });

  it("prefers the exact storage variant", () => {
    expect(look("Galaxy S24 Ultra", "Samsung", 1024)).toEqual({
      amount: 450_000,
      source: "daam_store",
      variantMatched: true,
    });
  });

  it("falls back to the plain price when the variant isn't listed", () => {
    expect(look("Galaxy S24 Ultra", "Samsung", 512)).toMatchObject({
      amount: 340_000,
      variantMatched: false,
    });
  });

  it("uses the cheapest variant when there is no plain entry", () => {
    expect(look("iPhone 15", "Apple", null)).toMatchObject({
      amount: 270_000,
      variantMatched: false,
    });
    expect(look("iPhone 15", "Apple", 256)).toMatchObject({
      amount: 300_000,
      variantMatched: true,
    });
  });

  it("prefers Daam Store prices over coming-soon prices", () => {
    expect(look("Reno12", "Oppo", null)).toMatchObject({ amount: 160_000, source: "daam_store" });
  });

  it("keeps the lower price when one list has the same phone twice", () => {
    expect(look("Y05", "Vivo", null)?.amount).toBe(41_000);
  });

  it("returns null for unpriced or unknown models", () => {
    expect(look("C31", "Realme", null)).toBeNull();
    expect(look("Galaxy S99", "Samsung", null)).toBeNull();
  });
});

describe("real Daam price lists", () => {
  it("builds without throwing and finds a known phone", async () => {
    const { DAAM_PHONES } = await import("@/lib/mock/daam-catalog");
    const real = buildPriceIndex(
      DAAM_PHONES.map((p) => ({ name: p.name, price: p.price, source: "daam_store" as const })),
    );
    expect(real.base.size).toBeGreaterThan(100);
    const hit = lookupReferencePrice(
      real,
      candidateNames({ name: "Galaxy S23", brandName: "Samsung" }),
      null,
    );
    expect(hit?.source).toBe("daam_store");
    expect(Number.isInteger(hit?.amount)).toBe(true);
  });
});
