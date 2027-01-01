import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
import { daamListings } from "@/lib/mock/marketplace";
import {
  baseModelName,
  mainSpecs,
  priceSummary,
  pricedStorePhones,
  storePhonesForBrand,
  storePhonesForModel,
} from "./buyer-content";
import { productImages } from "./sitemap";

describe("baseModelName", () => {
  it("drops the maker word and the storage in brackets", () => {
    expect(baseModelName("Apple iPhone 15 Pro Max (256GB)")).toBe("iphone 15 pro max");
    expect(baseModelName("Xiaomi Redmi Note 14")).toBe("redmi note 14");
    expect(baseModelName("Samsung Galaxy S24 Ultra (12GB-1TB)")).toBe("galaxy s24 ultra");
  });
});

describe("store phones for brand and model", () => {
  it("lists only priced, in-stock phones of the brand, cheapest first", () => {
    const apple = storePhonesForBrand("apple");
    expect(apple.length).toBeGreaterThan(0);
    expect(apple.every((p) => p.brand === "apple" && p.pricePkr > 0 && !p.unavailable)).toBe(true);
    const prices = apple.map((p) => p.pricePkr);
    expect(prices).toEqual([...prices].sort((a, b) => a - b));
  });

  it("matches a model exactly, not its bigger siblings", () => {
    const base = storePhonesForModel("apple", "iPhone 17");
    expect(base.length).toBeGreaterThan(0);
    expect(base.every((p) => baseModelName(p.modelName) === "iphone 17")).toBe(true);
    expect(storePhonesForModel("apple", "iPhone 17 Pro Max").map((p) => p.modelName)).not.toContain(
      base[0]!.modelName,
    );
  });

  it("summarises the cheapest and dearest phone", () => {
    const phones = pricedStorePhones(daamListings).slice(0, 5);
    const s = priceSummary(phones)!;
    expect(s.count).toBe(5);
    expect(s.min.price).toBe(Math.min(...phones.map((p) => p.pricePkr)));
    expect(s.max.price).toBe(Math.max(...phones.map((p) => p.pricePkr)));
    expect(priceSummary([])).toBeNull();
  });
});

describe("store names", () => {
  it("spell iPhone correctly", () => {
    expect(daamListings.some((p) => /\bIphone\b/.test(p.modelName))).toBe(false);
  });
});

describe("mainSpecs", () => {
  it("keeps the order and skips missing values", () => {
    expect(mainSpecs({ battery: "5000 mAh", chipset: "A18", display: " " })).toEqual([
      { key: "chipset", value: "A18" },
      { key: "battery", value: "5000 mAh" },
    ]);
    expect(mainSpecs(undefined)).toEqual([]);
  });
});

describe("productImages", () => {
  it("uses the webp copy for studio PNGs, dedupes and caps at 5", () => {
    const r2 = "https://daam-photos.qzm-daam.workers.dev/laptops/hp/x/01-hero.png";
    const out = productImages([r2, r2, null, "/local.png", ...Array(6).fill("https://a.b/c.webp")]);
    expect(out[0]).toBe("https://daam-photos.qzm-daam.workers.dev/laptops/hp/x/01-hero.w1200.webp");
    expect(out).toEqual([out[0], "https://a.b/c.webp"]);
  });
});
