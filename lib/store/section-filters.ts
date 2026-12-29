/**
 * Filters for the store sections that aren't phones (laptops, PC parts).
 *
 * Same idea as the phone filters (lib/store/filters.ts): pure functions, filter state in the URL
 * so a filtered view can be shared and the back button works. The server computes each item's
 * facet values once; the browser only matches strings.
 *
 * URL shape: `?price=u150,150-250&cpu=core-i5,ryzen-5&ram=16gb&sort=low`
 */

export type SectionKind = "laptops" | "pc";

export interface PriceBand {
  id: string;
  min: number;
  max: number;
}

/** Laptops and PC parts cost more than phones, so their bands are wider. */
export const SECTION_PRICE_BANDS: Record<SectionKind, PriceBand[]> = {
  laptops: [
    { id: "u150", min: 0, max: 150_000 },
    { id: "150-250", min: 150_000, max: 250_000 },
    { id: "250-400", min: 250_000, max: 400_000 },
    { id: "400p", min: 400_000, max: Infinity },
  ],
  pc: [
    { id: "u50", min: 0, max: 50_000 },
    { id: "50-100", min: 50_000, max: 100_000 },
    { id: "100-200", min: 100_000, max: 200_000 },
    { id: "200-400", min: 200_000, max: 400_000 },
    { id: "400p", min: 400_000, max: Infinity },
  ],
};

export const SECTION_SORTS = ["default", "low", "high"] as const;
export type SectionSort = (typeof SECTION_SORTS)[number];

/** One filter group: a facet key ("cpu") and the option ids it offers, in display order. */
export interface FacetGroup {
  key: string;
  options: { id: string; label: string }[];
}

/** Picked options per facet key, plus picked price bands. Empty = no filter. */
export interface SectionFilters {
  price: string[];
  facets: Record<string, string[]>;
}

export interface FilterableItem {
  price: number;
  available: boolean;
  /** Option ids this item has, per facet key. A missing key matches nothing for that facet. */
  facets: Record<string, string[]>;
}

type QueryLike = { get(name: string): string | null };

const RESERVED = new Set(["price", "sort", "cat", "q", "focus"]);

export function slugOption(value: string): string {
  return value
    .toLowerCase()
    .replace(/\+/g, "plus")
    .replace(/[^a-z0-9.]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function list(q: QueryLike, key: string): string[] {
  const raw = q.get(key);
  if (!raw) return [];
  return [
    ...new Set(
      raw
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
    ),
  ];
}

/** Reads filters for the given facet keys; unknown ids are dropped. */
export function parseSectionFilters(
  q: QueryLike,
  kind: SectionKind,
  groups: FacetGroup[],
): SectionFilters {
  const bands = new Set(SECTION_PRICE_BANDS[kind].map((b) => b.id));
  const facets: Record<string, string[]> = {};
  for (const g of groups) {
    if (RESERVED.has(g.key)) continue;
    const valid = new Set(g.options.map((o) => o.id));
    const picked = list(q, g.key).filter((id) => valid.has(id));
    if (picked.length > 0) facets[g.key] = picked;
  }
  return { price: list(q, "price").filter((id) => bands.has(id)), facets };
}

export function parseSectionSort(q: QueryLike): SectionSort {
  const s = q.get("sort");
  return (SECTION_SORTS as readonly string[]).includes(s ?? "") ? (s as SectionSort) : "default";
}

/** Writes filters and sort into a copy of `q`, dropping every facet key in `groups` first. */
export function writeSectionFilters(
  q: URLSearchParams,
  groups: FacetGroup[],
  f: SectionFilters,
  sort: SectionSort,
): URLSearchParams {
  const out = new URLSearchParams(q);
  for (const g of groups) out.delete(g.key);
  out.delete("price");
  out.delete("sort");
  if (f.price.length > 0) out.set("price", f.price.join(","));
  for (const [key, ids] of Object.entries(f.facets))
    if (ids.length > 0) out.set(key, ids.join(","));
  if (sort !== "default") out.set("sort", sort);
  return out;
}

export function activeSectionFilterCount(f: SectionFilters): number {
  return f.price.length + Object.values(f.facets).reduce((n, ids) => n + ids.length, 0);
}

export function inBand(price: number, band: PriceBand): boolean {
  return price > 0 && price >= band.min && price < band.max;
}

/** Any picked price band, and for each facet any picked option (OR within, AND across). */
export function matchesSectionFilters(
  item: FilterableItem,
  f: SectionFilters,
  kind: SectionKind,
): boolean {
  if (f.price.length > 0) {
    const bands = SECTION_PRICE_BANDS[kind].filter((b) => f.price.includes(b.id));
    if (!bands.some((b) => inBand(item.price, b))) return false;
  }
  for (const [key, ids] of Object.entries(f.facets)) {
    if (ids.length === 0) continue;
    const have = item.facets[key] ?? [];
    if (!ids.some((id) => have.includes(id))) return false;
  }
  return true;
}

/** In-stock first, then the chosen price order; "default" keeps the server's order. */
export function sortSectionItems<T extends { price: number; available: boolean }>(
  items: T[],
  sort: SectionSort,
): T[] {
  const byPrice = (a: T, b: T) =>
    sort === "low" ? a.price - b.price : sort === "high" ? b.price - a.price : 0;
  return [...items].sort((a, b) => Number(b.available) - Number(a.available) || byPrice(a, b));
}

/**
 * Filter groups built from the items themselves: every option that at least one item has, in
 * the order of `order` when given (else most items first). Groups with one option are dropped
 * (a filter that can't narrow anything is noise).
 */
export function buildFacetGroups(
  items: FilterableItem[],
  keys: string[],
  labels: Record<string, Record<string, string>> = {},
  order: Record<string, string[]> = {},
): FacetGroup[] {
  const groups: FacetGroup[] = [];
  for (const key of keys) {
    const counts = new Map<string, number>();
    for (const it of items)
      for (const id of it.facets[key] ?? []) counts.set(id, (counts.get(id) ?? 0) + 1);
    if (counts.size < 2) continue;
    const fixed = order[key];
    const ids = fixed
      ? fixed.filter((id) => counts.has(id))
      : [...counts].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([id]) => id);
    groups.push({ key, options: ids.map((id) => ({ id, label: labels[key]?.[id] ?? id })) });
  }
  return groups;
}
