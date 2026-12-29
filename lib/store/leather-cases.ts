/**
 * Daam Store leather cases (/store/cases/leather): pricing rule, data access, facets and cart ids.
 *
 * Data: lib/mock/daam-leather-cases.ts (public: names, models, colours, Daam prices). Where Daam
 * buys each case (supplier price + link) is in lib/mock/daam-leather-sources.ts, which is
 * server-only and never rendered.
 */
import { DAAM_LEATHER_CASES } from "@/lib/mock/daam-leather-cases";
import { DAAM_LEATHER_IMAGES } from "@/lib/mock/daam-leather-images";
import type { SectionImageSet } from "@/lib/store/section-images";

/** Phone brand a case fits. */
export type LeatherBrand =
  | "apple"
  | "samsung"
  | "infinix"
  | "tecno"
  | "xiaomi"
  | "oppo"
  | "vivo"
  | "realme"
  | "google"
  | "oneplus"
  | "motorola"
  | "itel"
  | "honor"
  | "nothing";

/** flip = book / wallet cover; back = back case; magsafe = back case with a magnetic ring. */
export type LeatherStyle = "flip" | "back" | "magsafe";

/**
 * Material as the maker states it: `pu` (PU / vegan leather), `leather-coated` (leather-coated
 * hard shell), `genuine` (real leather) or `unstated` (leather finish, maker doesn't say which).
 */
export type LeatherType = "pu" | "leather-coated" | "genuine" | "unstated";

/** One phone model a case style fits, in the colours in stock for that model. */
export interface LeatherFit {
  /** "iPhone 16 Pro Max", "Galaxy S24 Ultra", "Infinix Hot 50". */
  model: string;
  /** URL-safe model id ("iphone-16-pro-max"). */
  key: string;
  brand: LeatherBrand;
  colours: string[];
  /** Daam price in PKR (from the owner's rule). */
  price: number;
  available: boolean;
}

export interface StoreLeatherCase {
  slug: string;
  name: string;
  /** Brand that makes the case (CaseMe, GKK); null for unbranded cases. */
  maker: string | null;
  leather: LeatherType;
  style: LeatherStyle;
  fits: LeatherFit[];
}

/* ------------------------------------------------------------------ pricing */

/**
 * The owner's price rule (voice note, 30 Dec 2026, applied exactly):
 *   supplier price up to Rs 1,500 → Daam price Rs 2,500
 *   up to Rs 2,000               → Rs 3,000
 *   up to Rs 2,500               → Rs 3,500
 *   above Rs 2,500               → not sold (null)
 */
export const LEATHER_PRICE_RULE: readonly { upTo: number; price: number }[] = [
  { upTo: 1500, price: 2500 },
  { upTo: 2000, price: 3000 },
  { upTo: 2500, price: 3500 },
];

/** The three Daam prices a leather case can have. */
export const LEATHER_PRICE_TIERS: readonly number[] = LEATHER_PRICE_RULE.map((r) => r.price);

/** Daam price for a supplier price, or null when the case is left out (above Rs 2,500). */
export function leatherDaamPrice(sourcePrice: number): number | null {
  if (!Number.isFinite(sourcePrice) || sourcePrice <= 0) return null;
  return LEATHER_PRICE_RULE.find((r) => sourcePrice <= r.upTo)?.price ?? null;
}

/* ------------------------------------------------------------------ names */

export const LEATHER_BRAND_NAMES: Record<LeatherBrand, string> = {
  apple: "iPhone",
  samsung: "Samsung",
  infinix: "Infinix",
  tecno: "Tecno",
  xiaomi: "Redmi / Poco",
  oppo: "Oppo",
  vivo: "Vivo",
  realme: "Realme",
  google: "Google Pixel",
  oneplus: "OnePlus",
  motorola: "Motorola",
  itel: "itel",
  honor: "Honor",
  nothing: "Nothing",
};

/** Brands in the order buyers in Pakistan look for them. */
export const LEATHER_BRAND_ORDER: readonly LeatherBrand[] = [
  "apple",
  "samsung",
  "infinix",
  "tecno",
  "xiaomi",
  "oppo",
  "vivo",
  "realme",
  "google",
  "oneplus",
  "motorola",
  "honor",
  "itel",
  "nothing",
];

export const LEATHER_STYLE_ORDER: readonly LeatherStyle[] = ["flip", "back", "magsafe"];
export const LEATHER_TYPE_ORDER: readonly LeatherType[] = [
  "genuine",
  "pu",
  "leather-coated",
  "unstated",
];

/** Swatch colours for the colour names the supplier uses (data, not component styling). */
const COLOUR_HEX: Record<string, string> = {
  black: "#1d1d1f",
  brown: "#7b4a2d",
  "dark-brown": "#4e2f1d",
  "light-brown": "#b07b4f",
  maroon: "#6e1f2a",
  red: "#b3261e",
  "red-black": "#7a1c1c",
  blue: "#1f4e8c",
  green: "#2f6b3f",
  "sea-green": "#2e8b74",
  grey: "#8e8e93",
  white: "#f5f5f7",
  purple: "#6b4a9b",
  "rose-gold": "#d8a39d",
  pink: "#e8a3b8",
  gold: "#c9a45c",
  orange: "#d9772b",
  cream: "#efe6d2",
};

/** "Rose Gold" → "rose-gold". */
export function colourKey(colour: string): string {
  return colour
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function colourHex(colour: string): string | null {
  return COLOUR_HEX[colourKey(colour)] ?? null;
}

/** "Galaxy S24+" → "galaxy-s24-plus" (same as the generator's model keys). */
export function leatherModelKey(model: string): string {
  return model
    .toLowerCase()
    .replace(/\+/g, " plus")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/* ------------------------------------------------------------------ data access */

export function listLeatherCases(
  cases: readonly StoreLeatherCase[] = DAAM_LEATHER_CASES,
): StoreLeatherCase[] {
  return cases.filter((c) => c.fits.length > 0);
}

export function findLeatherCase(
  slug: string,
  cases: readonly StoreLeatherCase[] = DAAM_LEATHER_CASES,
): StoreLeatherCase | undefined {
  return cases.find((c) => c.slug === slug && c.fits.length > 0);
}

export function leatherHref(slug: string, modelKey?: string | null): string {
  return modelKey
    ? `/store/cases/leather/${slug}?model=${encodeURIComponent(modelKey)}`
    : `/store/cases/leather/${slug}`;
}

/** In stock when at least one model is in stock in at least one colour. */
export function leatherAvailable(c: StoreLeatherCase): boolean {
  return c.fits.some((f) => f.available);
}

export function leatherFit(c: StoreLeatherCase, modelKey: string | null | undefined) {
  if (!modelKey) return undefined;
  return c.fits.find((f) => f.key === modelKey);
}

/** Lowest and highest Daam price over the models in stock (all models if none are). */
export function leatherPriceRange(c: StoreLeatherCase): { min: number; max: number } {
  const live = c.fits.filter((f) => f.available);
  const prices = (live.length > 0 ? live : c.fits).map((f) => f.price);
  return { min: Math.min(...prices), max: Math.max(...prices) };
}

/** Every colour the case comes in, most common first (ties: name order). */
export function leatherColours(c: StoreLeatherCase): string[] {
  const counts = new Map<string, number>();
  for (const f of c.fits) for (const col of f.colours) counts.set(col, (counts.get(col) ?? 0) + 1);
  return [...counts].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([col]) => col);
}

/** Brands the case fits, in LEATHER_BRAND_ORDER. */
export function leatherBrands(c: StoreLeatherCase): LeatherBrand[] {
  const have = new Set(c.fits.map((f) => f.brand));
  return LEATHER_BRAND_ORDER.filter((b) => have.has(b));
}

/** Natural order for model names: "iPhone 9" before "iPhone 13". */
const modelCompare = (a: string, b: string) =>
  a.localeCompare(b, "en", { numeric: true, sensitivity: "base" });

export interface LeatherModelGroup {
  brand: LeatherBrand;
  models: { key: string; model: string }[];
}

/** Models grouped by brand (for the phone picker), newest-looking numbers last within a brand. */
export function leatherModelGroups(fits: readonly Pick<LeatherFit, "key" | "model" | "brand">[]) {
  const byBrand = new Map<LeatherBrand, Map<string, string>>();
  for (const f of fits) {
    const m = byBrand.get(f.brand) ?? new Map<string, string>();
    m.set(f.key, f.model);
    byBrand.set(f.brand, m);
  }
  return LEATHER_BRAND_ORDER.filter((b) => byBrand.has(b)).map((brand): LeatherModelGroup => ({
    brand,
    models: [...byBrand.get(brand)!]
      .map(([key, model]) => ({ key, model }))
      .sort((a, b) => modelCompare(a.model, b.model)),
  }));
}

/* ------------------------------------------------------------------ facets */

/** Filter ids for one case: phone brand, phone model, style, colour, material and price tier. */
export function leatherFacets(c: StoreLeatherCase): Record<string, string[]> {
  const live = c.fits.filter((f) => f.available);
  const fits = live.length > 0 ? live : c.fits;
  return {
    brand: [...new Set(fits.map((f) => f.brand))],
    model: fits.map((f) => f.key),
    style: [c.style],
    colour: [...new Set(fits.flatMap((f) => f.colours.map(colourKey)))],
    leather: [c.leather],
    tier: [...new Set(fits.map((f) => String(f.price)))],
  };
}

/** Facet keys shown as pills (the model picker is a select of its own). */
export const LEATHER_PILL_FACETS = ["brand", "style", "colour", "leather", "tier"] as const;

/* ------------------------------------------------------------------ cart */

/** Cart line id: one line per case + phone model + colour, e.g. `leather-x|m:iphone-16|c:black`. */
export function leatherCartId(slug: string, modelKey: string, colour?: string | null): string {
  const parts = [`leather-${slug}`, `m:${modelKey}`];
  if (colour) parts.push(`c:${colourKey(colour)}`);
  return parts.join("|");
}

/** Reads a leather cart id back; null for any other cart line. */
export function parseLeatherCartId(
  id: string,
): { slug: string; modelKey: string; colour: string | null } | null {
  const m = /^leather-([a-z0-9-]+)\|m:([a-z0-9-]+)(?:\|c:([a-z0-9-]+))?$/.exec(id);
  if (!m) return null;
  return { slug: m[1]!, modelKey: m[2]!, colour: m[3] ?? null };
}

/* ------------------------------------------------------------------ links to phones */

/** "Apple Iphone 17 Pro Max", "Samsung Galaxy S24 Ultra (12GB-256GB)" → "iphone 17 pro max", ... */
function phoneNameCore(name: string): string {
  return name
    .toLowerCase()
    .replace(/\(.*?\)/g, " ")
    .replace(/\b(apple|samsung|xiaomi|google|motorola)\b/g, " ")
    .replace(/\b[45]g\b/g, " ")
    .replace(/\+/g, " plus ")
    .replace(/\bmoto\b/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * The Daam Store phone page for the model a case fits, when the store sells that phone.
 * Prefers a phone that's in stock. `phones` are the store listings (name, link, sold out or not).
 */
export function daamPhoneHref(
  model: string,
  phones: readonly { modelName: string; href: string; unavailable: boolean }[],
): string | null {
  const want = phoneNameCore(model);
  const hits = phones.filter((p) => phoneNameCore(p.modelName) === want);
  return (hits.find((p) => !p.unavailable) ?? hits[0])?.href ?? null;
}

/* ------------------------------------------------------------------ photos */

/** Studio photos for a case (Muse is making them); null until they're wired in. */
export function leatherImages(
  slug: string,
  images: Readonly<Record<string, SectionImageSet>> = DAAM_LEATHER_IMAGES,
): SectionImageSet | null {
  return images[slug] ?? null;
}
