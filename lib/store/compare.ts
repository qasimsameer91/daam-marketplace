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
