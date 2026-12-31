import { describe, expect, it } from "vitest";
import {
  BEST_PRICE_PHONES,
  FINDER_PHONE,
  HERO_MAX_PHONES,
  HERO_MOBILE_COUNT,
  HERO_PHONE_RANGE,
  HERO_PHONES,
  type MotionPhone,
  STORE_MOTION_BASE,
  TILE_RISE_RANGE,
  WHY_IMAGES,
  coverProgress,
  heroColumns,
  rangeProgress,
} from "./store-motion";

const file = (p: MotionPhone) => p.src.split("/").pop();

describe("store motion pictures", () => {
  it("uses eight straight back views for the hero, six of them on phones", () => {
    expect(HERO_PHONES.map(file)).toEqual([
      "A01-iphone-17-pro-max.webp",
      "S1-samsung-galaxy-s25-ultra-back-titanium-silverblue.webp",
      "S4-xiaomi-15-back-black.webp",
      "S2-tecno-camon-40-pro-back-emerald-green.webp",
      "S3-oppo-reno-13-back-luminous-blue.webp",
      "A03-poco-f7-pro.webp",
      "A04-infinix-note-50-pro.webp",
      "A08-iphone-16.webp",
    ]);
    expect(HERO_PHONES.length).toBeLessThanOrEqual(HERO_MAX_PHONES);
    expect(HERO_MOBILE_COUNT).toBeGreaterThanOrEqual(4);
    expect(HERO_MOBILE_COUNT).toBeLessThanOrEqual(6);
    for (const p of [...HERO_PHONES, ...BEST_PRICE_PHONES, FINDER_PHONE]) {
      expect(p.src.startsWith(`${STORE_MOTION_BASE}motion/straight/`)).toBe(true);
      expect(p.width).toBeGreaterThan(0);
      expect(p.height).toBeGreaterThan(p.width);
    }
  });

  it("uses B01 + B02 for Best prices, Muse's F1 front for Which phone, W1–W4 for the tabs", () => {
    expect(BEST_PRICE_PHONES.map(file)).toEqual([
      "B01-iphone-17-pro-max.webp",
      "B02-samsung-galaxy-s25-ultra.webp",
    ]);
    expect(file(FINDER_PHONE)).toBe("F1-iphone-17-pro-max-front-deep-blue.webp");
    expect(WHY_IMAGES).toEqual([
      `${STORE_MOTION_BASE}why/W1-sealed.webp`,
      `${STORE_MOTION_BASE}why/W2-pta.webp`,
      `${STORE_MOTION_BASE}why/W3-one-price.webp`,
      `${STORE_MOTION_BASE}why/W4-backed.webp`,
    ]);
  });
});

describe("heroColumns", () => {
  const phones = (n: number): MotionPhone[] =>
    Array.from({ length: n }, (_, i) => ({ src: `p${i}.png`, width: 600, height: 1400 }));

  it("alternates start, end, start… so the columns stay level", () => {
    const { start, end, rows } = heroColumns(phones(5));
    expect(start.map((s) => s.index)).toEqual([0, 2, 4]);
    expect(end.map((s) => s.index)).toEqual([1, 3]);
    expect(start.every((s) => s.side === "start")).toBe(true);
    expect(end.every((s) => s.side === "end")).toBe(true);
    expect(rows).toBe(3);
  });

  it("takes 6–8 phones as 3–4 rows and leaves out anything past the maximum", () => {
    expect(heroColumns(phones(6)).rows).toBe(3);
    expect(heroColumns(phones(8)).rows).toBe(4);
    const many = heroColumns(phones(11));
    expect(many.start.length + many.end.length).toBe(HERO_MAX_PHONES);
    expect(many.rows).toBe(4);
  });

  it("copes with one phone or none", () => {
    expect(heroColumns(phones(1))).toMatchObject({ rows: 1, end: [] });
    expect(heroColumns([])).toEqual({ start: [], end: [], rows: 1 });
  });
});

describe("coverProgress", () => {
  it("is 0 when the box just touches the bottom and 1 when it has left the top", () => {
    expect(coverProgress(800, 400, 800)).toBe(0);
    expect(coverProgress(-400, 400, 800)).toBe(1);
    expect(coverProgress(200, 400, 800)).toBe(0.5);
  });

  it("clamps outside the range and survives bad input", () => {
    expect(coverProgress(2000, 400, 800)).toBe(0);
    expect(coverProgress(-2000, 400, 800)).toBe(1);
    expect(coverProgress(0, 0, 0)).toBe(0);
    expect(coverProgress(Number.NaN, 400, 800)).toBe(0);
  });
});

describe("rangeProgress", () => {
  const vh = 844;
  const h = 200;
  // cover p = (vh - top) / (vh + h)  →  top = vh - p (vh + h)
  const topAt = (p: number) => vh - p * (vh + h);

  it("is 0 before the range, 1 after it and linear between (like animation-range)", () => {
    const r = { start: 0.2, end: 0.6 };
    expect(rangeProgress(topAt(0.1), h, vh, r)).toBe(0);
    expect(rangeProgress(topAt(0.2), h, vh, r)).toBeCloseTo(0, 6);
    expect(rangeProgress(topAt(0.4), h, vh, r)).toBeCloseTo(0.5, 6);
    expect(rangeProgress(topAt(0.6), h, vh, r)).toBeCloseTo(1, 6);
    expect(rangeProgress(topAt(0.9), h, vh, r)).toBe(1);
  });

  it("treats an empty range as a step", () => {
    const r = { start: 0.5, end: 0.5 };
    expect(rangeProgress(topAt(0.4), h, vh, r)).toBe(0);
    expect(rangeProgress(topAt(0.6), h, vh, r)).toBe(1);
  });

  it("brings hero phones in one after another: a lower phone is never further in", () => {
    const tops = [345, 407, 532, 656, 718];
    for (const scroll of [0, 80, 160, 240]) {
      const ps = tops.map((t) => rangeProgress(t - scroll, 180, vh, HERO_PHONE_RANGE));
      for (let i = 1; i < ps.length; i++) expect(ps[i]).toBeLessThanOrEqual(ps[i - 1] ?? 1);
    }
    // At the top of the page the lowest phone has not started; 400px further it is fully in.
    expect(rangeProgress(718, 180, vh, HERO_PHONE_RANGE)).toBe(0);
    expect(rangeProgress(718 - 400, 180, vh, HERO_PHONE_RANGE)).toBe(1);
  });

  it("rises the tile phones while the picture area crosses the screen", () => {
    const art = 250;
    expect(rangeProgress(vh, art, vh, TILE_RISE_RANGE)).toBe(0);
    const mid = rangeProgress(vh / 2, art, vh, TILE_RISE_RANGE);
    expect(mid).toBeGreaterThan(0.3);
    expect(mid).toBeLessThan(1);
    expect(rangeProgress(0, art, vh, TILE_RISE_RANGE)).toBe(1);
  });
});
