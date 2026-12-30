import { describe, expect, it } from "vitest";
import { isCutout } from "./cutout";

describe("isCutout", () => {
  it("is true only for <name>.cut.webp", () => {
    expect(isCutout("https://x.test/laptops/a/01-hero.cut.webp")).toBe(true);
    expect(isCutout("https://x.test/laptops/a/01-hero.png")).toBe(false);
    expect(isCutout("https://x.test/a/01-hero.webp")).toBe(false);
    expect(isCutout("https://x.test/a/cut.webp")).toBe(false);
    expect(isCutout("https://x.test/a/01-hero.cut.webp?x=1")).toBe(false);
    expect(isCutout(undefined)).toBe(false);
    expect(isCutout("")).toBe(false);
  });
});
