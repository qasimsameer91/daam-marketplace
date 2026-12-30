/**
 * Pictures and pure maths for the Daam Store home's motion (components/landing/store-motion-*.tsx):
 * the phones scattered round the hero, the phones rising into the "Best prices" and
 * "Which phone?" tiles, and the four "Why buy from Daam" pictures.
 */
export const STORE_MOTION_BASE = "https://daam-photos.qzm-daam.workers.dev/store/";

export interface MotionPhone {
  src: string;
  /** Natural size of the transparent PNG, so each slot keeps its shape before it loads. */
  width: number;
  height: number;
}

const phone = (file: string, width: number, height: number): MotionPhone => ({
  src: `${STORE_MOTION_BASE}motion/${file}`,
  width,
  height,
});

/**
 * Hero phones A01–A08, in slot order (store-motion.css places slot n). On phones only the
 * slots marked in HERO_MOBILE_SLOTS show; the first two sit above the fold everywhere.
 */
export const HERO_PHONES: readonly MotionPhone[] = [
  phone("A01-iphone-17-pro-max.png", 1032, 1600),
  phone("A02-samsung-galaxy-s25-ultra.png", 937, 1600),
  phone("A03-poco-f7-pro.png", 1181, 1600),
  phone("A04-infinix-note-50-pro.png", 1006, 1600),
  phone("A05-tecno-camon-40-pro.png", 1069, 1600),
  phone("A06-vivo-v50.png", 1130, 1600),
  phone("A07-oppo-reno-13.png", 987, 1600),
  phone("A08-iphone-16.png", 1169, 1600),
];

/** Slots (0-based) that show on phones; the rest are hidden there and never download. */
export const HERO_MOBILE_SLOTS: readonly number[] = [0, 1, 2, 5, 7];

/** Slots preloaded with the page: above the fold at every width. */
export const HERO_PRELOAD_SLOTS: readonly number[] = [0, 1];

/** "Best prices" tile: iPhone 17 Pro Max (ends higher) and Galaxy S25 Ultra. */
export const BEST_PRICE_PHONES: readonly MotionPhone[] = [
  phone("B01-iphone-17-pro-max.png", 781, 1600),
  phone("B02-samsung-galaxy-s25-ultra.png", 878, 1600),
];

/** "Which phone?" tile: one Motorola Edge 60 Pro rising from the middle. */
export const FINDER_PHONES: readonly MotionPhone[] = [
  phone("C01-motorola-edge-60-pro.png", 671, 1600),
];

/** "Why buy from Daam" pictures (2400x1600), in tab order: Sealed, PTA, One price, Backed. */
export const WHY_IMAGES = [
  `${STORE_MOTION_BASE}why/W1-sealed.png`,
  `${STORE_MOTION_BASE}why/W2-pta.png`,
  `${STORE_MOTION_BASE}why/W3-one-price.png`,
  `${STORE_MOTION_BASE}why/W4-backed.png`,
] as const;

const clamp01 = (n: number) => (Number.isFinite(n) ? Math.min(1, Math.max(0, n)) : 0);

/**
 * The hero phones drift away over the first 80% of a screen of scrolling
 * (`animation-timeline: scroll(root)` with `animation-range: 0px 80vh` in store-motion.css).
 */
export const HERO_DRIFT_VIEWPORTS = 0.8;

/**
 * How far the hero phones have drifted out (0 = in place, 1 = gone) after scrolling `scrollY`
 * pixels, for browsers without CSS scroll-driven animations. Mirrors the CSS range above.
 */
export function heroDriftProgress(scrollY: number, viewport: number): number {
  const span = viewport * HERO_DRIFT_VIEWPORTS;
  if (!(span > 0)) return 0;
  return clamp01(scrollY / span);
}
