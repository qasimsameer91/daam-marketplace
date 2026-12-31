/**
 * Answers the app API's requests from the offline snapshot (assets/fixtures), with the same
 * filters, sorting and paging semantics as the web routes. Pure functions: the snapshot is passed
 * in, so tests can use a tiny one.
 */
import type {
  AppSnapshot,
  BrandsResponse,
  LaptopSummary,
  ListingSummary,
  ListingsQuery,
  Page,
  PcPartSummary,
  SectionQuery,
  StorePhoneSummary,
  StorePhonesQuery,
  SuggestResponse,
} from "./types";
import { PART_CATEGORIES } from "./types";

export const DEFAULT_PAGE_SIZE = 20;
export const MAX_PAGE_SIZE = 50;

/** Sub-brands that a parent brand filter includes (web: Xiaomi includes Redmi and Poco). */
const CHILD_BRANDS: Readonly<Record<string, readonly string[]>> = { xiaomi: ["redmi", "poco"] };

export function matchesBrand(itemBrand: string, brand: string | undefined): boolean {
  return !brand || itemBrand === brand || (CHILD_BRANDS[brand]?.includes(itemBrand) ?? false);
}

export function paginate<T>(list: readonly T[], page = 1, pageSize = DEFAULT_PAGE_SIZE): Page<T> {
  const size = Math.min(Math.max(1, Math.floor(pageSize)), MAX_PAGE_SIZE);
  const p = Math.max(1, Math.floor(page));
  const start = (p - 1) * size;
  const items = list.slice(start, start + size);
  return {
    items,
    page: p,
    pageSize: size,
    total: list.length,
    hasMore: start + items.length < list.length,
  };
}

/** Same normaliser as the web store search ("+" → "plus", punctuation → spaces). */
export function normalizeSearch(value: string): string {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\+/g, " plus ")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim()
    .replace(/\s+/g, " ");
}

/** Relevance of `name` for `query` (null = no match); mirrors the web's scoreName. */
export function scoreName(name: string, query: string): number | null {
  const q = normalizeSearch(query);
  if (q === "") return 0;
  const hay = normalizeSearch(name);
  const words = hay.split(" ");
  const tokens = q.split(" ");
  if (tokens.every((tok) => hay.includes(tok))) {
    let score = hay.startsWith(q) ? 100 : hay.includes(q) ? 40 : 0;
    for (const tok of tokens) {
      if (words.includes(tok)) score += 15;
      else if (words.some((w) => w.startsWith(tok))) score += 10;
      else score += 3;
    }
    return score;
  }
  const compact = q.replace(/ /g, "");
  return compact.length >= 2 && hay.replace(/ /g, "").includes(compact) ? 1 : null;
}

function rank<T extends { name: string; available: boolean; image: string | null }>(
  list: readonly T[],
  query: string | undefined,
): T[] {
  if (!query || normalizeSearch(query) === "") return [...list];
  const scored: { item: T; s: number; i: number }[] = [];
  list.forEach((item, i) => {
    const s = scoreName(item.name, query);
    if (s !== null)
      scored.push({ item, s: s + (item.available ? 20 : 0) + (item.image ? 5 : 0), i });
  });
  scored.sort((a, b) => b.s - a.s || a.item.name.length - b.item.name.length || a.i - b.i);
  return scored.map((x) => x.item);
}

function inPriceRange(price: number, min?: number, max?: number): boolean {
  if (min === undefined && max === undefined) return true;
  if (price <= 0) return false;
  return (min === undefined || price >= min) && (max === undefined || price <= max);
}

export function queryStorePhones(snap: AppSnapshot, q: StorePhonesQuery): Page<StorePhoneSummary> {
  const filtered = snap.storePhones.filter(
    (p) =>
      matchesBrand(p.brand, q.brand) &&
      (!q.condition || p.condition === q.condition) &&
      (!q.inStock || (p.available && !p.comingSoon)) &&
      inPriceRange(p.pricePkr, q.minPrice, q.maxPrice),
  );
  const list = rank(filtered, q.q);
  const sort = q.sort ?? "default";
  if (sort === "low") list.sort((a, b) => (a.pricePkr || Infinity) - (b.pricePkr || Infinity));
  if (sort === "high") list.sort((a, b) => b.pricePkr - a.pricePkr);
  if (sort === "new")
    list.sort(
      (a, b) => Number(b.available) - Number(a.available) || (b.launch ?? -1) - (a.launch ?? -1),
    );
  return paginate(list, q.page, q.pageSize);
}

const BAND_ORDER = ["great", "fair", "high", "unknown"];

export function queryListings(snap: AppSnapshot, q: ListingsQuery): Page<ListingSummary> {
  const query = q.q ? normalizeSearch(q.q) : "";
  const list = snap.listings.filter(
    (l) =>
      (!query ||
        normalizeSearch(`${l.title} ${l.brand} ${l.brandName} ${l.variantLabel}`).includes(
          query,
        )) &&
      matchesBrand(l.brand, q.brand) &&
      (!q.city || l.city === q.city) &&
      (!q.pta || l.ptaStatus === q.pta) &&
      (!q.condition || l.condition === q.condition) &&
      (!q.minPrice || l.pricePkr >= q.minPrice) &&
      (!q.maxPrice || l.pricePkr <= q.maxPrice) &&
      (q.sort !== "deals" || (l.ptaStatus !== "cpid_patched" && l.ptaStatus !== "unknown")),
  );
  const sort = q.sort ?? "new";
  list.sort((a, b) =>
    sort === "low"
      ? a.pricePkr - b.pricePkr
      : sort === "high"
        ? b.pricePkr - a.pricePkr
        : sort === "deals"
          ? BAND_ORDER.indexOf(a.daamBand) - BAND_ORDER.indexOf(b.daamBand)
          : b.publishedAt.localeCompare(a.publishedAt),
  );
  return paginate(list, q.page, q.pageSize);
}

function sectionSort<T extends { available: boolean; pricePkr: number }>(
  list: T[],
  sort: SectionQuery["sort"],
): T[] {
  return [...list].sort(
    (a, b) =>
      Number(b.available) - Number(a.available) ||
      (sort === "low" ? a.pricePkr - b.pricePkr : sort === "high" ? b.pricePkr - a.pricePkr : 0),
  );
}

export function queryLaptops(snap: AppSnapshot, q: SectionQuery): Page<LaptopSummary> {
  const list = rank(
    snap.laptops.filter(
      (l) => (!q.brand || l.brand === q.brand) && inPriceRange(l.pricePkr, q.minPrice, q.maxPrice),
    ),
    q.q,
  );
  return paginate(q.q && !q.sort ? list : sectionSort(list, q.sort), q.page, q.pageSize);
}

export function queryPcParts(snap: AppSnapshot, q: SectionQuery): Page<PcPartSummary> {
  const list = rank(
    snap.pcParts.filter(
      (p) =>
        (!q.category || p.category === q.category) &&
        (!q.brand || p.brand === q.brand) &&
        inPriceRange(p.pricePkr, q.minPrice, q.maxPrice),
    ),
    q.q,
  );
  return paginate(q.q && !q.sort ? list : sectionSort(list, q.sort), q.page, q.pageSize);
}

export function snapshotBrands(snap: AppSnapshot): BrandsResponse {
  const phones = new Map<string, { name: string; storeCount: number; listingCount: number }>();
  for (const p of snap.storePhones) {
    const b = phones.get(p.brand) ?? { name: p.brandName, storeCount: 0, listingCount: 0 };
    b.storeCount++;
    phones.set(p.brand, b);
  }
  for (const l of snap.listings) {
    const b = phones.get(l.brand) ?? { name: l.brandName, storeCount: 0, listingCount: 0 };
    b.listingCount++;
    phones.set(l.brand, b);
  }
  const laptops = new Map<string, { name: string; count: number }>();
  for (const l of snap.laptops) {
    const b = laptops.get(l.brand) ?? { name: l.brandName, count: 0 };
    b.count++;
    laptops.set(l.brand, b);
  }
  return {
    phones: [...phones].map(([slug, b]) => ({ slug, ...b })),
    laptops: [...laptops].map(([slug, b]) => ({ slug, ...b })),
    pcPartCategories: PART_CATEGORIES.map((id) => ({
      id,
      count: snap.pcParts.filter((p) => p.category === id).length,
    })),
  };
}

export function snapshotSuggest(snap: AppSnapshot, query: string): SuggestResponse {
  const q = query.trim().slice(0, 80);
  if (q === "") return { query: "", store: [], listings: [], brands: [] };
  const store = rank(snap.storePhones, q)
    .slice(0, 6)
    .map((p) => ({
      slugId: p.slugId,
      name: p.name,
      pricePkr: p.pricePkr,
      image: p.image,
      available: p.available,
      comingSoon: p.comingSoon,
    }));
  const listings = queryListings(snap, { q, pageSize: 4 }).items.map((l) => ({
    slugId: l.slugId,
    title: l.title,
    variantLabel: l.variantLabel,
    pricePkr: l.pricePkr,
  }));
  const lower = q.toLowerCase();
  const brands = snapshotBrands(snap)
    .phones.filter((b) => b.name.toLowerCase().startsWith(lower) || b.slug.startsWith(lower))
    .slice(0, 4)
    .map((b) => ({ slug: b.slug, name: b.name }));
  return { query: q, store, listings, brands };
}
