import { describe, expect, it } from "vitest";
import { buildUrl } from "./client";

describe("buildUrl", () => {
  it("targets /api/app/v1 and drops empty params", () => {
    const u = buildUrl("/store/phones", {
      q: "iphone 15",
      brand: undefined,
      inStock: true,
      page: 2,
      x: "",
    });
    expect(u).toMatch(/\/api\/app\/v1\/store\/phones\?q=iphone%2015&inStock=1&page=2$/);
  });
});
