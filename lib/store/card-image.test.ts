import { describe, expect, it } from "vitest";
import { cardImage, isCutout } from "./card-image";

const map = { "https://x.test/a/01-hero.webp": "https://x.test/a/01-hero.cut.webp" };

describe("cardImage", () => {
  it("uses the cut-out when there is one, else the original", () => {
    expect(cardImage("https://x.test/a/01-hero.webp", map)).toBe(
      "https://x.test/a/01-hero.cut.webp",
    );
    expect(cardImage("https://x.test/b/01-hero.webp", map)).toBe("https://x.test/b/01-hero.webp");
    expect(cardImage(null, map)).toBeNull();
    expect(cardImage("", map)).toBeNull();
  });
  it("spots cut-outs", () => {
    expect(isCutout("https://x.test/a/01-hero.cut.webp")).toBe(true);
    expect(isCutout("https://x.test/a/01-hero.webp")).toBe(false);
    expect(isCutout(null)).toBe(false);
  });
});
