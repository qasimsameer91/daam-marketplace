import { describe, expect, it } from "vitest";
import { DAAM_LAPTOPS } from "@/lib/mock/daam-laptops";
import { DAAM_PC_PARTS } from "@/lib/mock/daam-pc-parts";
import { similarItems } from "./similar-items";

const item = (slug: string, brand: string, price: number, available = true) => ({
  slug,
  brand,
  price,
  available,
});

describe("similarItems", () => {
  const current = item("cur", "hp", 100_000);

  it("keeps in-stock items within ±25%, closest price first, never the current one", () => {
    const pool = [
      current,
      item("a", "hp", 124_000),
      item("b", "hp", 101_000),
      item("c", "hp", 126_000), // outside the band
      item("d", "hp", 74_000), // outside the band
      item("e", "hp", 90_000, false), // out of stock
      item("f", "hp", 0), // no price
      item("g", "hp", 80_000),
    ];
    expect(similarItems(current, pool).map((x) => x.slug)).toEqual(["b", "g", "a"]);
  });

  it("makes room for up to two other brands when the closest are all the same brand", () => {
    const pool = [
      item("h1", "hp", 100_500),
      item("h2", "hp", 101_000),
      item("h3", "hp", 99_000),
      item("h4", "hp", 102_000),
      item("d1", "dell", 120_000),
      item("d2", "dell", 121_000),
      item("l1", "Lenovo", 80_000),
      item("a1", "acer", 122_000),
    ];
    const out = similarItems(current, pool, { max: 4 });
    expect(out).toHaveLength(4);
    expect(out.map((x) => x.slug)).toEqual(["h1", "h2", "d1", "l1"]);
    // Still sorted by closeness.
    const gaps = out.map((x) => Math.abs(x.price - current.price));
    expect([...gaps].sort((a, b) => a - b)).toEqual(gaps);
  });

  it("caps at max and returns nothing for an unpriced item", () => {
    const pool = Array.from({ length: 20 }, (_, i) => item(`x${i}`, `b${i}`, 100_000 + i));
    expect(similarItems(current, pool)).toHaveLength(8);
    expect(similarItems(current, pool, { max: 1 })).toHaveLength(1);
    expect(similarItems(item("z", "hp", 0), pool)).toEqual([]);
  });

  it("works on the real catalogues", () => {
    const laptop = DAAM_LAPTOPS.find((l) => l.available)!;
    const sims = similarItems(laptop, DAAM_LAPTOPS);
    expect(sims.length).toBeLessThanOrEqual(8);
    for (const s of sims) {
      expect(s.slug).not.toBe(laptop.slug);
      expect(s.available).toBe(true);
      expect(Math.abs(s.price - laptop.price)).toBeLessThanOrEqual(laptop.price * 0.25);
    }
    const gpu = DAAM_PC_PARTS.find((p) => p.category === "gpu" && p.available)!;
    const gpus = similarItems(
      gpu,
      DAAM_PC_PARTS.filter((p) => p.category === "gpu"),
    );
    expect(gpus.every((p) => p.category === "gpu")).toBe(true);
  });
});
