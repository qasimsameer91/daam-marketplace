/**
 * Pictures and pure maths for the Daam Store home's motion (components/landing/store-motion-*.tsx):
 * the two columns of phones beside the hero, the phones rising into the "Best prices" and
 * "Which phone?" tiles, and the four "Why buy from Daam" pictures.
 */
export const STORE_MOTION_BASE = "https://daam-photos.qzm-daam.workers.dev/store/";

export interface MotionPhone {
  src: string;
  /** Natural size of the original transparent PNG (the served WebP keeps its shape), so each slot keeps its shape before it loads. */
  width: number;
  height: number;
}

/** Straight (0°) cut-outs: store/motion/straight/<file>. */
const straight = (file: string, width: number, height: number): MotionPhone => ({
  src: `${STORE_MOTION_BASE}motion/straight/${file}`,
  width,
  height,
});

/**
 * Hero phones: straight BACK views only (Muse's S1–S4 and the straightened A-series). Slots
 * alternate start side, end side, start, end… (heroColumns), ordered so that neighbours, down a
 * column and across a row, differ in colour. The first HERO_MOBILE_COUNT show on phones;
 * desktop shows up to HERO_MAX_PHONES. Spare: A06 Vivo V50 (mint, too close to its neighbours).
 */
export const HERO_PHONES: readonly MotionPhone[] = [
  straight("A01-iphone-17-pro-max.webp", 628, 1437), // orange
  straight("S1-samsung-galaxy-s25-ultra-back-titanium-silverblue.webp", 719, 1600), // silver-blue
  straight("S4-xiaomi-15-back-black.webp", 709, 1600), // black
  straight("S2-tecno-camon-40-pro-back-emerald-green.webp", 681, 1600), // emerald
  straight("S3-oppo-reno-13-back-luminous-blue.webp", 676, 1600), // light blue
  straight("A03-poco-f7-pro.webp", 619, 1519), // black
  straight("A04-infinix-note-50-pro.webp", 604, 1460), // green
  straight("A08-iphone-16.webp", 621, 1449), // teal
];

/** The most hero slots the layout is built for (4 down each side, desktop). */
export const HERO_MAX_PHONES = 8;

/** Hero slots shown on phones and tablets (3 down each side); the rest are desktop-only. */
export const HERO_MOBILE_COUNT = 6;

/** "Best prices" tile: iPhone 17 Pro Max (ends higher) and Galaxy S25 Ultra, straight fronts. */
export const BEST_PRICE_PHONES: readonly MotionPhone[] = [
  straight("B01-iphone-17-pro-max.webp", 674, 1484),
  straight("B02-samsung-galaxy-s25-ultra.webp", 690, 1503),
];

/** "Which phone?" tile: one big, upright, front-facing screen (Muse's F1, 1129x2400). */
export const FINDER_PHONE: MotionPhone = straight(
  "F1-iphone-17-pro-max-front-deep-blue.webp",
  1129,
  2400,
);

/** "Why buy from Daam" pictures (2400x1600), in tab order: Sealed, PTA, One price, Backed. */
export const WHY_IMAGES = [
  `${STORE_MOTION_BASE}why/W1-sealed.webp`,
  `${STORE_MOTION_BASE}why/W2-pta.webp`,
  `${STORE_MOTION_BASE}why/W3-one-price.webp`,
  `${STORE_MOTION_BASE}why/W4-backed.webp`,
] as const;

export interface HeroSlot {
  phone: MotionPhone;
  /** Index in HERO_PHONES. */
  index: number;
  side: "start" | "end";
}

/**
 * Splits the hero phones into the start-side and end-side columns, alternating, so the two
 * columns stay level (at most one apart) and their phones come in turn by turn going down.
 * Anything past HERO_MAX_PHONES is left out.
 */
export function heroColumns(phones: readonly MotionPhone[]): {
  start: HeroSlot[];
  end: HeroSlot[];
  /** Phones in the longer column: every phone is sized to fit that many down the hero. */
  rows: number;
} {
  const start: HeroSlot[] = [];
  const end: HeroSlot[] = [];
  phones.slice(0, HERO_MAX_PHONES).forEach((phone, index) => {
    const side = index % 2 === 0 ? "start" : "end";
    (side === "start" ? start : end).push({ phone, index, side });
  });
  return { start, end, rows: Math.max(1, start.length, end.length) };
}

const clamp01 = (n: number) => (Number.isFinite(n) ? Math.min(1, Math.max(0, n)) : 0);

/**
 * The view-timeline "cover" progress of a box on the block axis: 0 when its top edge meets the
 * bottom of the viewport, 1 when its bottom edge leaves the top. Same maths as CSS `view()`.
 */
export function coverProgress(top: number, height: number, viewport: number): number {
  const span = viewport + height;
  if (!(span > 0)) return 0;
  return clamp01((viewport - top) / span);
}

/** A slice of the cover range, as fractions: `animation-range: cover <start×100>% cover <end×100>%`. */
export interface CoverRange {
  start: number;
  end: number;
}

/**
 * How far through `range` a box is (0 before it, 1 after it, linear between): the scroll
 * fallback for browsers without CSS scroll-driven animations. Matches the CSS ranges below.
 */
export function rangeProgress(
  top: number,
  height: number,
  viewport: number,
  range: CoverRange,
): number {
  const width = range.end - range.start;
  const p = coverProgress(top, height, viewport);
  if (!(width > 0)) return p >= range.end ? 1 : 0;
  return clamp01((p - range.start) / width);
}

/**
 * Each hero phone slides in from its side while its own box moves from the bottom of the
 * screen to a little above the middle. Must match `.sm-ph-in` in store-motion.css.
 */
export const HERO_PHONE_RANGE: CoverRange = { start: 0.15, end: 0.42 };

/**
 * The tile phones rise from below the card's bottom edge while the picture area moves from
 * just inside the bottom of the screen to the upper part. Must match `.sm-tp` in store-motion.css.
 */
export const TILE_RISE_RANGE: CoverRange = { start: 0.1, end: 0.55 };
