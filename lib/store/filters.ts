/**
 * Daam Store home filters: price band, RAM, storage, 5G only, and the sort order.
 *
 * Pure functions only, safe on the client. The server reads the big spec/variant files once and
 * hands each phone a small `PhoneFacets`; the browser filters on those. Filter state lives in the
 * URL query (`?price=30-60&ram=8,12&rom=256&5g=1&sort=new`) so a filtered view can be shared and
 * the back button steps through it.
 */
import { parseNameVariant, parseRamSpec, parseStorageSpec, type StoreVariant } from "./variants";

/* ---- Options ---- */

export const PRICE_BANDS = [
  { id: "u30", min: 0, max: 30_000 },
  { id: "30-60", min: 30_000, max: 60_000 },
  { id: "60-100", min: 60_000, max: 100_000 },
  { id: "100-200", min: 100_000, max: 200_000 },
  { id: "200p", min: 200_000, max: Infinity },
] as const;
export type PriceBand = (typeof PRICE_BANDS)[number]["id"];

/** RAM pills in GB; the last one means "this much or more". */
export const RAM_OPTIONS = [4, 6, 8, 12, 16] as const;
/** Storage pills in GB; the last one (1 TB) means "this much or more". */
export const STORAGE_OPTIONS = [64, 128, 256, 512, 1024] as const;

export const STORE_SORTS = ["default", "low", "high", "new"] as const;
export type StoreSort = (typeof STORE_SORTS)[number];

export interface StoreFilters {
  /** Price bands (any of them); empty = any price. */
  price: PriceBand[];
  /** RAM pills (any of them); empty = any RAM. */
  ram: number[];
  /** Storage pills (any of them); empty = any storage. */
  storage: number[];
  /** Only phones that list 5G. */
  fiveG: boolean;
}

export const NO_FILTERS: StoreFilters = { price: [], ram: [], storage: [], fiveG: false };

/** What a phone offers, computed on the server from its specs/variants. */
export interface PhoneFacets {
  /** Physical RAM options (GB), any variant. Empty = not known. */
  ram: number[];
  /** Built-in storage options (GB), any variant. Empty = not known. */
  storage: number[];
  /** The spec's network line (or the name) lists 5G. */
  fiveG: boolean;
  /** Launch as a sortable number YYYYMMDD (unknown month/day = 00); null when unknown. */
  launch: number | null;
}

/* ---- Matching ---- */

export function inPriceBand(price: number, band: PriceBand): boolean {
  const b = PRICE_BANDS.find((x) => x.id === band);
  // Price 0 = not announced yet: it isn't in any band.
  return b !== undefined && price > 0 && price >= b.min && price < b.max;
}

/** The last RAM / storage pills ("16GB+", "1TB+") match that size or more. */
const lastRam = 16;
const lastStorage = 1024;

function matchesSize(have: number[], picked: number[], top: number): boolean {
  if (picked.length === 0) return true;
  return have.some((gb) => picked.some((p) => (p === top ? gb >= top : gb === p)));
}

export function matchesFilters(
  phone: { price: number; facets?: PhoneFacets | null },
  f: StoreFilters,
): boolean {
  if (f.price.length > 0 && !f.price.some((b) => inPriceBand(phone.price, b))) return false;
  const facets = phone.facets;
  if (f.fiveG && !facets?.fiveG) return false;
  if (!matchesSize(facets?.ram ?? [], f.ram, lastRam)) return false;
  if (!matchesSize(facets?.storage ?? [], f.storage, lastStorage)) return false;
  return true;
}

export function activeFilterCount(f: StoreFilters): number {
  return f.price.length + f.ram.length + f.storage.length + (f.fiveG ? 1 : 0);
}

/** Add the value if missing, remove it if present; keeps the option order. */
export function toggle<T>(list: readonly T[], value: T, order: readonly T[]): T[] {
  const next = list.includes(value) ? list.filter((x) => x !== value) : [...list, value];
  return order.filter((x) => next.includes(x));
}

/* ---- Sorting ---- */

/**
 * Sort an already-ranked list. "default" keeps the given order; "low"/"high" by price (price 0 =
 * not announced goes last); "new" by launch, newest first, unknown launch last. Stable: ties keep
 * the ranking they came in with.
 */
export function sortPhones<
  T extends { price: number; available?: boolean; facets?: PhoneFacets | null },
>(list: T[], sort: StoreSort): T[] {
  if (sort === "default") return list;
  const out = [...list];
  if (sort === "low") out.sort((a, b) => (a.price || Infinity) - (b.price || Infinity));
  if (sort === "high") out.sort((a, b) => b.price - a.price);
  if (sort === "new")
    // Newest first among phones you can buy; sold-out phones follow, also newest first.
    out.sort(
      (a, b) =>
        Number(b.available !== false) - Number(a.available !== false) ||
        (b.facets?.launch ?? -1) - (a.facets?.launch ?? -1),
    );
  return out;
}

/* ---- URL query ---- */

type QueryValue = string | string[] | undefined;
type QueryLike = URLSearchParams | Record<string, QueryValue>;

function read(q: QueryLike, key: string): string | undefined {
  if (q instanceof URLSearchParams) return q.get(key) ?? undefined;
  const v = q[key];
  return Array.isArray(v) ? v[0] : v;
}

function readList(q: QueryLike, key: string): string[] {
  return (read(q, key) ?? "")
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
}

function readSizes(q: QueryLike, key: string, options: readonly number[]): number[] {
  const picked = new Set(
    readList(q, key).map((s) => (/^1\s*tb$/.test(s) ? 1024 : Number(s.replace(/gb$/, "")))),
  );
  return options.filter((o) => picked.has(o));
}

/** Filters from the URL query. Unknown values are dropped, never guessed. */
export function parseFilters(q: QueryLike): StoreFilters {
  const price = new Set(readList(q, "price"));
  const fiveG = read(q, "5g");
  return {
    price: PRICE_BANDS.map((b) => b.id).filter((id) => price.has(id)),
    ram: readSizes(q, "ram", RAM_OPTIONS),
    storage: readSizes(q, "rom", STORAGE_OPTIONS),
    fiveG: fiveG === "1" || fiveG === "true",
  };
}

export function parseSort(q: QueryLike): StoreSort {
  const s = read(q, "sort");
  return (STORE_SORTS as readonly string[]).includes(s ?? "") ? (s as StoreSort) : "default";
}

/**
 * Write filters + sort into a copy of `current`, leaving its other keys (q, brand, focus...)
 * alone. Defaults are removed so a clean store has a clean URL.
 */
export function writeFilters(
  current: URLSearchParams,
  f: StoreFilters,
  sort: StoreSort,
): URLSearchParams {
  const next = new URLSearchParams(current);
  const set = (key: string, value: string) => (value ? next.set(key, value) : next.delete(key));
  set("price", f.price.join(","));
  set("ram", f.ram.join(","));
  set("rom", f.storage.join(","));
  set("5g", f.fiveG ? "1" : "");
  set("sort", sort === "default" ? "" : sort);
  return next;
}

/* ---- Facets (run on the server with the spec/variant data) ---- */

const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];

/**
 * PriceOye launch strings → YYYYMMDD number. "2025-09-10", "12-12-2019" (day first), "2024",
 * "2023, April 15", "2023, August. Released 2023, September" (the announcement counts),
 * "Feburary, 2021". "Not announced yet" → null.
 */
/** Latest launch year a spec page can sensibly state; later years are source typos (e.g. "2031"). */
export const MAX_LAUNCH_YEAR = new Date().getUTCFullYear() + 1;

export function parseLaunchDate(raw: string | undefined): number | null {
  const n = parseLaunchDateRaw(raw);
  return n !== null && Math.floor(n / 10_000) > MAX_LAUNCH_YEAR ? null : n;
}

function parseLaunchDateRaw(raw: string | undefined): number | null {
  if (!raw) return null;
  const s = raw
    .toLowerCase()
    .split(/\.\s*released/)[0]!
    .trim();
  let m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (m) return Number(m[1]) * 10_000 + Number(m[2]) * 100 + Number(m[3]);
  m = s.match(/^(\d{1,2})-(\d{1,2})-(\d{4})$/);
  if (m) return Number(m[3]) * 10_000 + Number(m[2]) * 100 + Number(m[1]);
  const year = s.match(/\b(19|20)\d{2}\b/);
  if (!year) return null;
  const y = Number(year[0]);
  const monthAt = MONTHS.findIndex((mo) =>
    new RegExp(`\\b${mo}`).test(s.replace("feburary", "feb")),
  );
  const month = monthAt >= 0 ? monthAt + 1 : 0;
  const day = month > 0 ? Number(s.match(/[a-z]+\s+(\d{1,2})\b/)?.[1] ?? 0) : 0;
  return y * 10_000 + month * 100 + (day >= 1 && day <= 31 ? day : 0);
}

const uniqSorted = (xs: number[]) => [...new Set(xs)].sort((a, b) => a - b);

/**
 * Facets for one store phone from its spec fields and generated variant rows (all optional).
 * RAM/storage come from every source that states them: the variant rows, the spec's RAM and
 * storage fields, and a "(8GB-256GB)" in the name. Nothing is inferred beyond those.
 */
export function phoneFacets(
  name: string,
  specs?: { ram?: string; storage?: string; network?: string; launch_date?: string } | null,
  variants?: { ram: number | null; storage: number }[] | null,
): PhoneFacets {
  const rows: StoreVariant[] = [...(variants ?? [])];
  const named = parseNameVariant(name);
  if (named) rows.push(named);
  const ramSpec = parseRamSpec(specs?.ram);
  const storageSpec = parseStorageSpec(specs?.storage);
  rows.push(...ramSpec.pairs, ...storageSpec.pairs);
  const ram = uniqSorted([...rows.flatMap((r) => (r.ram === null ? [] : [r.ram])), ...ramSpec.ram]);
  const storage = uniqSorted([...rows.map((r) => r.storage), ...storageSpec.storage]);
  const fiveG = /\b5g\b/i.test(specs?.network ?? "") || /\b5g\b/i.test(name);
  return { ram, storage, fiveG, launch: parseLaunchDate(specs?.launch_date) };
}
