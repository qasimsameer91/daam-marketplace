import { describe, expect, it } from "vitest";
import {
  BEST_PRICE_PHONES,
  FINDER_PHONES,
  HERO_MOBILE_SLOTS,
  HERO_PHONES,
  HERO_PRELOAD_SLOTS,
  STORE_MOTION_BASE,
  WHY_IMAGES,
  heroDriftProgress,
} from "./store-motion";

describe("store motion pictures", () => {
  it("lists the eight hero phones A01–A08 under store/motion", () => {
    expect(HERO_PHONES).toHaveLength(8);
    HERO_PHONES.forEach((p, i) => {
      expect(p.src.startsWith(`${STORE_MOTION_BASE}motion/A0${i + 1}-`)).toBe(true);
      expect(p.width).toBeGreaterThan(0);
      expect(p.height).toBe(1600);
    });
  });

  it("shows 4–5 phones on mobile, preloading only slots that show there", () => {
    expect(HERO_MOBILE_SLOTS.length).toBeGreaterThanOrEqual(4);
    expect(HERO_MOBILE_SLOTS.length).toBeLessThanOrEqual(5);
    expect(HERO_PRELOAD_SLOTS).toHaveLength(2);
    for (const s of [...HERO_MOBILE_SLOTS, ...HERO_PRELOAD_SLOTS]) {
      expect(s).toBeGreaterThanOrEqual(0);
      expect(s).toBeLessThan(HERO_PHONES.length);
    }
    for (const s of HERO_PRELOAD_SLOTS) expect(HERO_MOBILE_SLOTS).toContain(s);
  });

  it("uses B01 + B02 for Best prices, C01 for Which phone, W1–W4 for the tabs", () => {
    expect(BEST_PRICE_PHONES.map((p) => p.src.split("/").pop())).toEqual([
      "B01-iphone-17-pro-max.png",
      "B02-samsung-galaxy-s25-ultra.png",
    ]);
    expect(FINDER_PHONES.map((p) => p.src.split("/").pop())).toEqual([
      "C01-motorola-edge-60-pro.png",
    ]);
    expect(WHY_IMAGES).toEqual([
      `${STORE_MOTION_BASE}why/W1-sealed.png`,
      `${STORE_MOTION_BASE}why/W2-pta.png`,
      `${STORE_MOTION_BASE}why/W3-one-price.png`,
      `${STORE_MOTION_BASE}why/W4-backed.png`,
    ]);
  });
});

describe("heroDriftProgress", () => {
  it("keeps the phones in place at the top of the page", () => {
    expect(heroDriftProgress(0, 844)).toBe(0);
    expect(heroDriftProgress(-30, 844)).toBe(0);
  });

  it("drifts linearly over 80% of a screen, then stays gone", () => {
    expect(heroDriftProgress(0.4 * 844, 844)).toBeCloseTo(0.5, 6);
    expect(heroDriftProgress(0.8 * 900, 900)).toBe(1);
    expect(heroDriftProgress(5000, 900)).toBe(1);
  });

  it("survives a zero or broken viewport", () => {
    expect(heroDriftProgress(100, 0)).toBe(0);
    expect(heroDriftProgress(Number.NaN, 844)).toBe(0);
    expect(heroDriftProgress(100, Number.NaN)).toBe(0);
  });
});
