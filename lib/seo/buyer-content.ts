import { daamListings, type MockListing } from "@/lib/mock/marketplace";

/**
 * Buyer-question content for brand, model and Pakfon Store phone pages: which store phones
 * belong to a brand or a catalogue model, and the facts their price lists and FAQs are built
 * from. Pure and unit-tested; the wording lives in messages (namespace `BuyerFaq`).
 *
 * Only Pakfon's own catalogue facts are used (store price, PTA status as listed, specs). No
 * market prices from other sites, no reviews, no invented numbers.
 */

/** First words of store names that are the maker, not part of the model name. */
const MAKER_WORDS = new Set([
  "apple",
  "samsung",
  "xiaomi",
  "oppo",
  "vivo",
  "infinix",
  "tecno",
  "realme",
  "honor",
  "nothing",
  "motorola",
  "nokia",
  "google",
  "oneplus",
  "huawei",
  "itel",
  "zte",
  "qmobile",
  "sony",
  "lenovo",
]);

const squash = (s: string) =>
  s
    .toLowerCase()
    .replace(/\([^)]*\)/g, " ")
    .replace(/\+/g, " plus ")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

/** "Apple iPhone 15 Pro Max (256GB)" -> "iphone 15 pro max"; "Xiaomi Redmi Note 14" -> "redmi note 14". */
export function baseModelName(storeName: string): string {
  const words = squash(storeName).split(" ");
  if (words.length > 1 && MAKER_WORDS.has(words[0]!)) words.shift();
  return words.join(" ");
}

/** Store phones that can be priced: in stock, with a price. */
export function pricedStorePhones(pool: readonly MockListing[] = daamListings): MockListing[] {
  return pool.filter((p) => !p.unavailable && !p.comingSoon && p.pricePkr > 0);
}

/** In-stock, priced Pakfon Store phones of one brand (catalogue brand slug), cheapest first. */
export function storePhonesForBrand(
  brand: string,
  pool: readonly MockListing[] = daamListings,
): MockListing[] {
  return pricedStorePhones(pool)
    .filter((p) => p.brand === brand)
    .sort((a, b) => a.pricePkr - b.pricePkr || a.modelName.localeCompare(b.modelName));
}

/**
 * Pakfon Store phones that are exactly this catalogue model (any storage variant), cheapest
 * first. "iPhone 15" does not pick up "iPhone 15 Pro Max". Includes phones that aren't in
 * stock, so the page can still link to them; callers filter with `pricedStorePhones`.
 */
export function storePhonesForModel(
  brand: string,
  modelName: string,
  pool: readonly MockListing[] = daamListings,
): MockListing[] {
  const want = squash(modelName);
  return pool
    .filter((p) => p.brand === brand && baseModelName(p.modelName) === want)
    .sort((a, b) => a.pricePkr - b.pricePkr);
}

export type PriceSummary = {
  count: number;
  min: { name: string; price: number; href: string };
  max: { name: string; price: number; href: string };
};

/** Cheapest and dearest of a non-empty list of priced phones. */
export function priceSummary(phones: readonly MockListing[]): PriceSummary | null {
  if (phones.length === 0) return null;
  const sorted = [...phones].sort((a, b) => a.pricePkr - b.pricePkr);
  const lo = sorted[0]!;
  const hi = sorted.at(-1)!;
  return {
    count: sorted.length,
    min: { name: lo.modelName, price: lo.pricePkr, href: lo.href },
    max: { name: hi.modelName, price: hi.pricePkr, href: hi.href },
  };
}

/** Spec facts for a one-line "main specs" answer, in a fixed order, only those on file. */
export const MAIN_SPEC_KEYS = [
  "chipset",
  "display",
  "ram",
  "storage",
  "main_camera",
  "battery",
] as const;

export function mainSpecs(
  specs: Partial<Record<(typeof MAIN_SPEC_KEYS)[number], string>> | undefined,
): { key: (typeof MAIN_SPEC_KEYS)[number]; value: string }[] {
  if (!specs) return [];
  return MAIN_SPEC_KEYS.flatMap((key) => {
    const value = specs[key]?.trim();
    return value ? [{ key, value }] : [];
  });
}
