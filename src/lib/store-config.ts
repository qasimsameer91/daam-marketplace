/**
 * Pictures and fixed lists of the Pakfon Store home, copied from the website source
 * (daam-marketplace lib/landing/store-motion.ts, lib/landing/data.ts and
 * app/[locale]/(store)/store/page.tsx). Same R2 URLs as the website; nothing here is invented.
 * The app API doesn't return these, so they live in the app as typed config.
 */
export const R2 = "https://daam-photos.qzm-daam.workers.dev/";
export const STORE_MOTION_BASE = `${R2}store/`;
export const RENDER_BASE = `${R2}landing-3d/`;

export interface MotionPhone {
  src: string;
  /** Natural size of the transparent PNG (straight, upright). */
  width: number;
  height: number;
}
const straight = (file: string, width: number, height: number): MotionPhone => ({
  src: `${STORE_MOTION_BASE}motion/straight/${file}`,
  width,
  height,
});

/** Hero phones, in slot order (start, end, start, end…). Phones show the first 6. */
export const HERO_PHONES: readonly MotionPhone[] = [
  straight("A01-iphone-17-pro-max.png", 628, 1437),
  straight("S1-samsung-galaxy-s25-ultra-back-titanium-silverblue.png", 719, 1600),
  straight("S4-xiaomi-15-back-black.png", 709, 1600),
  straight("S2-tecno-camon-40-pro-back-emerald-green.png", 681, 1600),
  straight("S3-oppo-reno-13-back-luminous-blue.png", 676, 1600),
  straight("A03-poco-f7-pro.png", 619, 1519),
];

/** The lying (90°) picture of a hero phone: camera end towards the copy. */
export function lyingSrc(src: string, side: "start" | "end", rtl: boolean): string {
  return src.replace("/motion/straight/", `/motion/lying-${(side === "start") !== rtl ? "cw" : "ccw"}/`);
}

export const BEST_PRICE_PHONES: readonly MotionPhone[] = [
  straight("B01-iphone-17-pro-max.png", 674, 1484),
  straight("B02-samsung-galaxy-s25-ultra.png", 690, 1503),
];
export const FINDER_PHONE: MotionPhone = straight("F1-iphone-17-pro-max-front-deep-blue.png", 1129, 2400);

/** "Why buy from Pakfon" pictures, in tab order: Sealed, PTA, One price, Backed. */
export const WHY_IMAGES = [
  `${STORE_MOTION_BASE}why/W1-sealed.png`,
  `${STORE_MOTION_BASE}why/W2-pta.png`,
  `${STORE_MOTION_BASE}why/W3-one-price.png`,
  `${STORE_MOTION_BASE}why/W4-backed.png`,
] as const;

/** "Top phones" tile picture. */
export const TILE_TOP_IMAGE = `${RENDER_BASE}store/store-new.png`;

/** Scroll ranges (fractions of the CSS view() "cover" range). */
export const HERO_PHONE_RANGE = { start: 0.15, end: 0.42 } as const;
export const TILE_RISE_RANGE = { start: 0.1, end: 0.55 } as const;

const clamp01 = (n: number) => (Number.isFinite(n) ? Math.min(1, Math.max(0, n)) : 0);

/** CSS view() "cover" progress: 0 when the box's top meets the bottom of the viewport. */
export function coverProgress(top: number, height: number, viewport: number): number {
  "worklet";
  const span = viewport + height;
  if (!(span > 0)) return 0;
  const p = (viewport - top) / span;
  return Number.isFinite(p) ? Math.min(1, Math.max(0, p)) : 0;
}

export function rangeProgress(
  top: number,
  height: number,
  viewport: number,
  range: { start: number; end: number },
): number {
  "worklet";
  const p = coverProgress(top, height, viewport);
  const width = range.end - range.start;
  if (!(width > 0)) return p >= range.end ? 1 : 0;
  const q = (p - range.start) / width;
  return Math.min(1, Math.max(0, q));
}
export { clamp01 };

/** The five featured Store phones (model row and lineup), as on the website. */
export interface FeaturedPhone {
  slugId: string;
  name: string;
  short: string;
  brand: string;
  pricePkr: number;
  render: string;
}
const featured = (slugId: string, name: string, short: string, brand: string, pricePkr: number, render: string) => ({
  slugId,
  name,
  short,
  brand,
  pricePkr,
  render: `${RENDER_BASE}${render}/`,
});
export const FEATURED_PHONES: readonly FeaturedPhone[] = [
  featured("samsung-galaxy-s24-ultra-box-d00omvwd", "Samsung Galaxy S24 Ultra", "Galaxy S24 Ultra", "Samsung", 325999, "galaxy-s24-ultra"),
  featured("apple-iphone-17-pro-max-box-d00ow7yu", "Apple Iphone 17 Pro Max", "iPhone 17 Pro Max", "Apple", 474395, "iphone-17-pro-max"),
  featured("xiaomi-redmi-note-14-pro-box-d00on20c", "Xiaomi Redmi Note 14 Pro", "Redmi Note 14 Pro", "Redmi", 76995, "redmi-note-14-pro"),
  featured("samsung-galaxy-a17-box-d00owe2t", "Samsung Galaxy A17", "Galaxy A17", "Samsung", 70995, "galaxy-a17"),
  featured("infinix-note-60-edge-5g-box-d00nn8q7", "Infinix Note 60 Edge 5G", "Note 60 Edge 5G", "Infinix", 95495, "infinix-note-60-edge-5g"),
];

/** Store brands with a Muse tile, in the website's order. */
export const STORE_BRANDS: readonly { slug: string; name: string }[] = [
  ["apple", "Apple"],
  ["samsung", "Samsung"],
  ["xiaomi", "Xiaomi"],
  ["redmi", "Redmi"],
  ["poco", "Poco"],
  ["oppo", "Oppo"],
  ["vivo", "Vivo"],
  ["realme", "Realme"],
  ["tecno", "Tecno"],
  ["infinix", "Infinix"],
  ["honor", "Honor"],
  ["motorola", "Motorola"],
  ["nokia", "Nokia"],
  ["nothing", "Nothing"],
  ["itel", "itel"],
  ["qmobile", "QMobile"],
  ["zte", "ZTE"],
].map(([slug, name]) => ({ slug: slug!, name: name! }));

const BRAND_TILES = new Set([
  "apple", "asus", "google", "huawei", "lenovo", "lg", "oneplus", "sony", "honor", "infinix", "itel",
  "motorola", "nokia", "nothing", "oppo", "poco", "qmobile", "realme", "redmi", "samsung", "tecno",
  "vivo", "xiaomi", "zte",
]);
export function brandTileImage(slug: string): string | undefined {
  return BRAND_TILES.has(slug) ? `${RENDER_BASE}brands/${slug}.png` : undefined;
}

/** The website's "Hot right now" picks when there is no view data: the priciest in stock first. */
export function pickHot<T extends { id: string; pricePkr: number; available: boolean; image: string | null }>(
  phones: T[],
  limit = 8,
): T[] {
  return phones
    .filter((p) => p.available && p.image !== null)
    .sort((a, b) => b.pricePkr - a.pricePkr)
    .slice(0, limit);
}
