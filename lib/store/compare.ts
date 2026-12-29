/**
 * Daam Store "compare phones": up to three store phones, kept in this browser only (like the
 * cart). Phones are stored by their store short id (the last part of `/store/[slug]-[shortId]`).
 * The spec helpers below are pure and unit-tested in compare.test.ts.
 */

export const COMPARE_KEY = "daam-compare-v1";
export const COMPARE_EVENT = "daam-compare-change";
/** Most phones side by side. */
export const MAX_COMPARE = 3;

const SHORT_ID = /^[a-z0-9]{1,16}$/;
/** A short id, or a `slug-shortId` / slug from a shared link. */
const PARAM_KEY = /^[a-z0-9][a-z0-9-]{0,119}$/;

export function isCompareId(value: unknown): value is string {
  return typeof value === "string" && SHORT_ID.test(value);
}

/** The short id of a store phone link (`/store/apple-iphone-17-box-d00abc1` → `d00abc1`). */
export function shortIdFromHref(href: string): string | null {
  const path = href.split(/[?#]/)[0] ?? "";
  const last = path.slice(path.lastIndexOf("/") + 1);
  const id = last.slice(last.lastIndexOf("-") + 1);
  return isCompareId(id) ? id : null;
}

/** Valid, unique ids in order, at most MAX_COMPARE. */
export function cleanCompareIds(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  const out: string[] = [];
  for (const id of value) {
    if (isCompareId(id) && !out.includes(id)) out.push(id);
    if (out.length === MAX_COMPARE) break;
  }
  return out;
}

export function readCompare(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(COMPARE_KEY);
    return cleanCompareIds(raw ? JSON.parse(raw) : []);
  } catch {
    return [];
  }
}

export function writeCompare(ids: string[]) {
  try {
    window.localStorage.setItem(COMPARE_KEY, JSON.stringify(cleanCompareIds(ids)));
  } catch {
    /* private mode / blocked storage */
  }
  window.dispatchEvent(new Event(COMPARE_EVENT));
}

export type CompareAddResult = "added" | "exists" | "full" | "invalid";

export function addToCompare(id: string): CompareAddResult {
  if (!isCompareId(id)) return "invalid";
  const ids = readCompare();
  if (ids.includes(id)) return "exists";
  if (ids.length >= MAX_COMPARE) return "full";
  writeCompare([...ids, id]);
  return "added";
}

export function removeFromCompare(id: string) {
  const ids = readCompare();
  if (ids.includes(id)) writeCompare(ids.filter((i) => i !== id));
}

/** Add or remove one phone; "full" when three are already picked. */
export function toggleCompare(id: string): "added" | "removed" | "full" | "invalid" {
  if (readCompare().includes(id)) {
    removeFromCompare(id);
    return "removed";
  }
  const result = addToCompare(id);
  return result === "exists" ? "added" : result;
}

export function clearCompare() {
  writeCompare([]);
}

/** `?ids=a,b,c` (or repeated `ids`) → lower-case keys in order, unique, at most MAX_COMPARE. */
export function parseCompareParam(value: string | string[] | undefined): string[] {
  const raw = Array.isArray(value) ? value.join(",") : (value ?? "");
  const out: string[] = [];
  for (const part of raw.slice(0, 600).split(",")) {
    const key = part.trim().toLowerCase();
    if (PARAM_KEY.test(key) && !out.includes(key)) out.push(key);
    if (out.length === MAX_COMPARE) break;
  }
  return out;
}

/** Link to the compare page for these phones. */
export function compareHref(ids: string[]): string {
  const clean = cleanCompareIds(ids);
  return clean.length > 0 ? `/store/compare?ids=${clean.join(",")}` : "/store/compare";
}

/* ----- Spec numbers, for the "best" mark in numeric rows ----- */

const UNIT_GB: Record<string, number> = { mb: 1 / 1024, gb: 1, tb: 1024 };

/**
 * Largest memory size in GB: "8 GB" → 8, "6/8 GB" → 8, "256GB , 512GB ,1TB" → 1024. A number
 * takes the next unit after it ("6/8 GB"); text without a unit ("Standard") → null.
 */
export function capacityGb(text: string | undefined): number | null {
  if (!text) return null;
  let best: number | null = null;
  let pending: number[] = [];
  for (const m of text.matchAll(/(\d+(?:\.\d+)?)\s*(tb|gb|mb)?\b/gi)) {
    pending.push(Number(m[1]));
    const unit = m[2]?.toLowerCase();
    if (!unit) continue;
    for (const n of pending) {
      const gb = n * UNIT_GB[unit]!;
      if (best === null || gb > best) best = gb;
    }
    pending = [];
  }
  return best;
}

function maxBefore(text: string | undefined, unit: RegExp): number | null {
  if (!text) return null;
  let best: number | null = null;
  for (const m of text.matchAll(unit)) {
    const n = Number(m[1]);
    if (Number.isFinite(n) && (best === null || n > best)) best = n;
  }
  return best;
}

/** Battery size: "Li-Po 5000 mAh, non-removable" → 5000. */
export function batteryMah(text: string | undefined): number | null {
  return maxBefore(text, /(\d{3,5})\s*mah/gi);
}

/** Biggest camera: "48 MP + 8 MP + 2 MP" → 48. */
export function megapixels(text: string | undefined): number | null {
  return maxBefore(text, /(\d+(?:\.\d+)?)\s*mp\b/gi);
}

/** Fastest charging: "67W wired, 50W wireless" → 67. */
export function chargingWatts(text: string | undefined): number | null {
  return maxBefore(text, /(\d+(?:\.\d+)?)\s*w\b/gi);
}

/** Does the network line list 5G? null when there is no network line. */
export function has5g(network: string | undefined): boolean | null {
  if (!network) return null;
  return /\b5g\b/i.test(network);
}

/**
 * Columns holding the best value (`max` or `min`). Nothing is marked when fewer than two phones
 * have a value or all values are the same.
 */
export function bestIndexes(values: (number | null)[], prefer: "max" | "min" = "max"): number[] {
  const known = values.filter((v): v is number => v !== null && Number.isFinite(v));
  if (known.length < 2) return [];
  const target = prefer === "max" ? Math.max(...known) : Math.min(...known);
  if (known.every((v) => v === target)) return [];
  return values.flatMap((v, i) => (v === target ? [i] : []));
}

/* ----- Laptops and PC parts: the same compare, one list per section ----- */

/**
 * Store sections besides phones that have their own compare list. Each keeps its own browser
 * list, so phones, laptops and PC parts never mix. PC parts also keep a `group` (the part
 * category): a graphics card is only compared with graphics cards.
 */
export type CompareSection = "laptops" | "pc";

export const SECTION_COMPARE_KEYS: Record<CompareSection, string> = {
  laptops: "daam-compare-laptops-v1",
  pc: "daam-compare-pc-v1",
};
export const SECTION_COMPARE_EVENT = "daam-section-compare-change";

/**
 * PC part categories that can be compared, in the PC page's order. Kept here (not imported from
 * lib/store/pc-parts) so the browser code doesn't pull in the parts catalogue; a test keeps the
 * two lists equal.
 */
export const PC_COMPARE_GROUPS = [
  "gpu",
  "cpu",
  "ram",
  "ssd",
  "motherboard",
  "psu",
  "monitor",
] as const;
export type PcCompareGroup = (typeof PC_COMPARE_GROUPS)[number];

export function isPcCompareGroup(value: unknown): value is PcCompareGroup {
  return typeof value === "string" && (PC_COMPARE_GROUPS as readonly string[]).includes(value);
}

/** The PC page's category from its `?cat=` value (the page shows graphics cards without one). */
export function pcGroupFromParam(value: string | null | undefined): PcCompareGroup {
  return isPcCompareGroup(value) ? value : "gpu";
}

/** A section's compare list: item slugs in order, plus the PC part category (null for laptops). */
export interface SectionCompareList {
  group: string | null;
  ids: string[];
}

const EMPTY_LIST: SectionCompareList = { group: null, ids: [] };

export function isSectionCompareId(value: unknown): value is string {
  return typeof value === "string" && PARAM_KEY.test(value);
}

/** The slug of a laptop / PC part link (`/store/pc/msi-rtx-4060?x=1` → `msi-rtx-4060`). */
export function slugFromHref(href: string): string | null {
  const path = (href.split(/[?#]/)[0] ?? "").replace(/\/+$/, "");
  const slug = path.slice(path.lastIndexOf("/") + 1);
  return isSectionCompareId(slug) ? slug : null;
}

/** A stored list made safe: valid unique slugs (at most MAX_COMPARE) and a valid group. */
export function cleanSectionList(value: unknown, section: CompareSection): SectionCompareList {
  if (!value || typeof value !== "object" || Array.isArray(value)) return EMPTY_LIST;
  const raw = value as { group?: unknown; ids?: unknown };
  const ids: string[] = [];
  if (Array.isArray(raw.ids)) {
    for (const id of raw.ids) {
      if (isSectionCompareId(id) && !ids.includes(id)) ids.push(id);
      if (ids.length === MAX_COMPARE) break;
    }
  }
  if (ids.length === 0) return EMPTY_LIST;
  if (section === "laptops") return { group: null, ids };
  // PC parts without a known category can't be checked, so they are dropped.
  return isPcCompareGroup(raw.group) ? { group: raw.group, ids } : EMPTY_LIST;
}

export type SectionAddResult = "added" | "exists" | "full" | "other-group" | "invalid";

/**
 * What adding one item would do, without touching storage. A full list or a list of another
 * PC category is never replaced silently: the caller shows a message instead.
 */
export function planSectionAdd(
  list: SectionCompareList,
  section: CompareSection,
  id: string,
  group: string | null,
): { result: SectionAddResult; next: SectionCompareList } {
  const g = section === "laptops" ? null : group;
  if (!isSectionCompareId(id) || (section === "pc" && !isPcCompareGroup(g))) {
    return { result: "invalid", next: list };
  }
  if (list.ids.includes(id)) return { result: "exists", next: list };
  if (list.ids.length > 0 && list.group !== g) return { result: "other-group", next: list };
  if (list.ids.length >= MAX_COMPARE) return { result: "full", next: list };
  return { result: "added", next: { group: g, ids: [...list.ids, id] } };
}

export function readSectionCompare(section: CompareSection): SectionCompareList {
  if (typeof window === "undefined") return EMPTY_LIST;
  try {
    const raw = window.localStorage.getItem(SECTION_COMPARE_KEYS[section]);
    return cleanSectionList(raw ? JSON.parse(raw) : null, section);
  } catch {
    return EMPTY_LIST;
  }
}

export function writeSectionCompare(section: CompareSection, list: SectionCompareList) {
  try {
    window.localStorage.setItem(
      SECTION_COMPARE_KEYS[section],
      JSON.stringify(cleanSectionList(list, section)),
    );
  } catch {
    /* private mode / blocked storage */
  }
  window.dispatchEvent(new Event(SECTION_COMPARE_EVENT));
}

export function addToSectionCompare(
  section: CompareSection,
  id: string,
  group: string | null,
): SectionAddResult {
  const { result, next } = planSectionAdd(readSectionCompare(section), section, id, group);
  if (result === "added") writeSectionCompare(section, next);
  return result;
}

export function removeFromSectionCompare(section: CompareSection, id: string) {
  const list = readSectionCompare(section);
  if (list.ids.includes(id)) {
    writeSectionCompare(section, { group: list.group, ids: list.ids.filter((i) => i !== id) });
  }
}

/** Add or remove one item. "full" / "other-group" leave the list as it was. */
export function toggleSectionCompare(
  section: CompareSection,
  id: string,
  group: string | null,
): "added" | "removed" | "full" | "other-group" | "invalid" {
  if (readSectionCompare(section).ids.includes(id)) {
    removeFromSectionCompare(section, id);
    return "removed";
  }
  const result = addToSectionCompare(section, id, group);
  return result === "exists" ? "added" : result;
}

/** Start a new list with just this item: only when the buyer asks for it. */
export function restartSectionCompare(
  section: CompareSection,
  id: string,
  group: string | null,
): SectionAddResult {
  const { result, next } = planSectionAdd(EMPTY_LIST, section, id, group);
  if (result === "added") writeSectionCompare(section, next);
  return result;
}

export function clearSectionCompare(section: CompareSection) {
  writeSectionCompare(section, EMPTY_LIST);
}

const SECTION_COMPARE_PATH: Record<CompareSection, string> = {
  laptops: "/store/laptops/compare",
  pc: "/store/pc/compare",
};

/** Link to a section's compare page for these slugs. */
export function sectionCompareHref(section: CompareSection, ids: string[]): string {
  const clean = cleanSectionList({ group: "gpu", ids }, section).ids;
  const path = SECTION_COMPARE_PATH[section];
  return clean.length > 0 ? `${path}?ids=${clean.join(",")}` : path;
}

/** The section list page to pick more items from. */
export function sectionListHref(section: CompareSection, group: string | null): string {
  if (section === "laptops") return "/store/laptops";
  return isPcCompareGroup(group) && group !== "gpu" ? `/store/pc?cat=${group}` : "/store/pc";
}

/** Which compare list a store page belongs to (the floating pill follows it). */
export function compareSectionForPath(pathname: string): CompareSection | "phones" {
  if (/^\/store\/laptops(\/|$)/.test(pathname)) return "laptops";
  if (/^\/store\/pc(\/|$)/.test(pathname)) return "pc";
  return "phones";
}

/**
 * Read / write / link functions for one compare list, so the compare view can work the same
 * way for phones (unchanged) and for a section.
 */
export interface CompareStore {
  read(): string[];
  write(ids: string[]): void;
  href(ids: string[]): string;
}

export const PHONE_COMPARE_STORE: CompareStore = {
  read: readCompare,
  write: writeCompare,
  href: compareHref,
};

export function compareStoreFor(
  section: CompareSection | "phones",
  group: string | null,
): CompareStore {
  if (section === "phones") return PHONE_COMPARE_STORE;
  return {
    read: () => readSectionCompare(section).ids,
    write: (ids) => writeSectionCompare(section, { group, ids }),
    href: (ids) => sectionCompareHref(section, ids),
  };
}

/* ----- Differences between columns ----- */

const norm = (v: string) => v.toLowerCase().replace(/\s+/g, "");

/**
 * Does a spec row differ between the columns? Only listed values count: at least two of them,
 * and not all the same (ignoring case and spacing). "Not listed" alone is no difference.
 */
export function rowDiffers(values: (string | null)[]): boolean {
  const known = values.filter((v): v is string => v !== null && v.trim() !== "").map(norm);
  return known.length >= 2 && new Set(known).size > 1;
}

/** First plain number in a spec ("7,000 MB/s" → 7000, "16 Threads" → 16). */
export function firstNumber(text: string | undefined): number | null {
  if (!text) return null;
  const m = /(\d[\d,]*(?:\.\d+)?)/.exec(text);
  if (!m) return null;
  const n = Number(m[1]!.replace(/,/g, ""));
  return Number.isFinite(n) ? n : null;
}

/** Spec keys of several items in first-seen order, each once. */
export function unionSpecKeys(lists: [string, string][][]): string[] {
  const out: string[] = [];
  for (const specs of lists) for (const [k] of specs) if (!out.includes(k)) out.push(k);
  return out;
}
