import { describe, expect, it } from "vitest";
import {
  addRecent,
  matchesSearch,
  normalizeSearch,
  rankPhones,
  scoreName,
  splitVariant,
} from "./search";

const phone = (name: string, available = true, image: string | null = "x.webp") => ({
  name,
  available,
  image,
});

describe("store search", () => {
  it("normalizes case, accents, plus and punctuation", () => {
    expect(normalizeSearch("  Galaxy S24+ (8GB/256GB) ")).toBe("galaxy s24 plus 8gb 256gb");
    expect(normalizeSearch("Héllo—World")).toBe("hello world");
    expect(normalizeSearch("")).toBe("");
  });

  it("needs every query word, in any order", () => {
    expect(matchesSearch("Samsung Galaxy S24 Ultra", "ultra s24")).toBe(true);
    expect(matchesSearch("Samsung Galaxy S24 Ultra", "s24 fold")).toBe(false);
    expect(matchesSearch("Apple iPhone 15 Pro", "iphone15")).toBe(true);
    expect(scoreName("Apple iPhone 15", "")).toBe(0);
  });

  it("ranks prefix and whole-word matches above loose ones", () => {
    expect(scoreName("iPhone 15", "iphone")!).toBeGreaterThan(
      scoreName("Apple iPhone 15", "iphone")!,
    );
    expect(scoreName("Redmi Note 13", "note")!).toBeGreaterThan(
      scoreName("Galaxy Notebook", "note")!,
    );
  });

  it("puts in-stock phones with photos first, then shorter names, keeping store order on ties", () => {
    const list = [
      phone("Apple iPhone 15 Pro Max", true),
      phone("Apple iPhone 15", false),
      phone("Apple iPhone 15 Pro", true, null),
      phone("Apple iPhone 15 Plus", true),
      phone("Samsung Galaxy A15", true),
    ];
    expect(rankPhones(list, "iphone 15").map((p) => p.name)).toEqual([
      "Apple iPhone 15 Plus",
      "Apple iPhone 15 Pro Max",
      "Apple iPhone 15 Pro",
      "Apple iPhone 15",
    ]);
    expect(rankPhones(list, "iphone 15", 2)).toHaveLength(2);
    expect(rankPhones(list, "  ")).toBe(list);
    expect(rankPhones(list, "nokia")).toEqual([]);
  });

  it("splits a trailing variant from the model name", () => {
    expect(splitVariant("Galaxy S24 (8GB/256GB)")).toEqual({
      model: "Galaxy S24",
      variant: "8GB/256GB",
    });
    expect(splitVariant("Apple iPhone 15")).toEqual({ model: "Apple iPhone 15", variant: null });
  });

  it("keeps recent searches newest first, unique and capped", () => {
    expect(addRecent([], "  iphone ")).toEqual(["iphone"]);
    expect(addRecent(["Pixel", "iphone"], "IPHONE")).toEqual(["IPHONE", "Pixel"]);
    expect(addRecent(["a", "b", "c", "d", "e"], "f")).toEqual(["f", "a", "b", "c", "d"]);
    expect(addRecent(["a"], "   ")).toEqual(["a"]);
  });
});
