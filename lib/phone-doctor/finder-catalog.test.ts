import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

describe("finder catalogue", () => {
  it("builds a pool of priced Daam Store phones with brands", async () => {
    const { getFinderPool, getFinderBrands } = await import("./finder-catalog");
    const pool = getFinderPool();
    expect(pool.length).toBeGreaterThan(50);
    expect(pool.every((c) => c.price > 0 && c.href.startsWith("/store/"))).toBe(true);
    expect(getFinderBrands().length).toBeGreaterThan(3);
    console.info(`finder pool: ${pool.length} phones, ${getFinderBrands().length} brands`);
  });
});
