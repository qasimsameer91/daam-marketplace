/**
 * Filtering and sorting for the /parts browse page. Pure: the page keeps the filters in the URL.
 */
import {
  MARKET_PART_CATEGORIES,
  PART_CONDITIONS,
  type MarketPartCategory,
  type PartCondition,
} from "./part-listing";

export const PART_PRICE_BANDS = ["under_25k", "25k_75k", "75k_150k", "over_150k"] as const;
export type PartPriceBand = (typeof PART_PRICE_BANDS)[number];

export const PART_SORTS = ["newest", "low", "high"] as const;
export type PartSort = (typeof PART_SORTS)[number];

/** [min, max) in PKR. */
const BAND_RANGE: Record<PartPriceBand, [number, number]> = {
  under_25k: [0, 25_000],
  "25k_75k": [25_000, 75_000],
  "75k_150k": [75_000, 150_000],
  over_150k: [150_000, Number.POSITIVE_INFINITY],
};

export interface PartBrowseFilters {
  category: string;
  condition: string;
  city: string;
  price: string;
  sort: string;
}

export interface PartBrowseItem {
  category: MarketPartCategory;
  condition: PartCondition;
  citySlug: string;
  pricePkr: number;
  publishedAt: string;
}

const pick = <T extends string>(list: readonly T[], v: string): T | "" =>
  (list as readonly string[]).includes(v) ? (v as T) : "";

/** Unknown values from the URL are ignored, never an error. */
export function cleanPartFilters(f: Partial<PartBrowseFilters>): PartBrowseFilters {
  return {
    category: pick(MARKET_PART_CATEGORIES, f.category ?? ""),
    condition: pick(PART_CONDITIONS, f.condition ?? ""),
    city: (f.city ?? "").replace(/[^a-z0-9-]/g, ""),
    price: pick(PART_PRICE_BANDS, f.price ?? ""),
    sort: pick(PART_SORTS, f.sort ?? "") || "newest",
  };
}

export function inPriceBand(price: number, band: string): boolean {
  const range = BAND_RANGE[band as PartPriceBand];
  if (!range) return true;
  return price >= range[0] && price < range[1];
}

export function filterParts<T extends PartBrowseItem>(
  items: readonly T[],
  raw: Partial<PartBrowseFilters>,
): T[] {
  const f = cleanPartFilters(raw);
  const out = items.filter(
    (p) =>
      (!f.category || p.category === f.category) &&
      (!f.condition || p.condition === f.condition) &&
      (!f.city || p.citySlug === f.city) &&
      (!f.price || inPriceBand(p.pricePkr, f.price)),
  );
  const newest = (a: T, b: T) => b.publishedAt.localeCompare(a.publishedAt);
  return out.sort((a, b) =>
    f.sort === "low"
      ? a.pricePkr - b.pricePkr || newest(a, b)
      : f.sort === "high"
        ? b.pricePkr - a.pricePkr || newest(a, b)
        : newest(a, b),
  );
}

/** How many items each value of one filter would show, with the other filters kept. */
export function countBy<T extends PartBrowseItem>(
  items: readonly T[],
  filters: Partial<PartBrowseFilters>,
  key: "category" | "condition" | "city" | "price",
  values: readonly string[],
): Record<string, number> {
  return Object.fromEntries(
    values.map((v) => [v, filterParts(items, { ...filters, [key]: v }).length]),
  );
}
