import { describe, expect, it } from "vitest";
import { DAAM_LAPTOPS } from "@/lib/mock/daam-laptops";
import { laptopSpecLine, listLaptops } from "./laptops";

describe("store laptops", () => {
  it("lists in-stock laptops first and sorts by price", () => {
    const list = listLaptops("all", "low");
    const firstOut = list.findIndex((l) => !l.available);
    expect(list.slice(firstOut).every((l) => !l.available)).toBe(true);
    const inStock = list.slice(0, firstOut);
    expect(inStock.every((l, i) => i === 0 || inStock[i - 1]!.price <= l.price)).toBe(true);
  });
  it("has unique slugs and whole-rupee prices", () => {
    expect(new Set(DAAM_LAPTOPS.map((l) => l.slug)).size).toBe(DAAM_LAPTOPS.length);
    expect(DAAM_LAPTOPS.every((l) => Number.isInteger(l.price) && l.price > 0)).toBe(true);
  });
  it("builds a short spec line", () => {
    expect(laptopSpecLine(DAAM_LAPTOPS[0]!)).toMatch(/·/);
  });
});
