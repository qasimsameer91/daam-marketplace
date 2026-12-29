/**
 * Daam Store search: one matcher for the instant suggestions and the store grid, so both always
 * agree. Pure functions (unit-tested in search.test.ts).
 */

export interface SearchablePhone {
  name: string;
  available: boolean;
  image: string | null;
}

/** Lower-case, strip accents, "+" → " plus ", punctuation → spaces, collapsed whitespace. */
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

/**
 * Relevance of `name` for `query`, or null when it doesn't match. Every word of the query has to
 * appear in the name; "iphone15" also finds "iPhone 15" (spaces ignored as a fallback).
 */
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

export function matchesSearch(name: string, query: string): boolean {
  return scoreName(name, query) !== null;
}

/**
 * Phones matching `query`, best first: relevance, then in stock, then with a photo, then the
 * shorter model name (variant ignored), then the original store order. An empty query keeps the store order.
 */
export function rankPhones<T extends SearchablePhone>(
  phones: T[],
  query: string,
  limit?: number,
): T[] {
  if (normalizeSearch(query) === "") return limit === undefined ? phones : phones.slice(0, limit);
  const scored: { p: T; s: number; len: number; i: number }[] = [];
  phones.forEach((p, i) => {
    const base = scoreName(p.name, query);
    if (base === null) return;
    const len = splitVariant(p.name).model.length;
    scored.push({ p, s: base + (p.available ? 20 : 0) + (p.image ? 5 : 0), len, i });
  });
  // Shorter model name first ("iPhone 15 (128GB)" before "iPhone 15 Pro"); the variant is ignored.
  scored.sort((a, b) => b.s - a.s || a.len - b.len || a.i - b.i);
  const list = scored.map((x) => x.p);
  return limit === undefined ? list : list.slice(0, limit);
}

/** "Galaxy S24 (8GB/256GB)" → { model: "Galaxy S24", variant: "8GB/256GB" }. */
export function splitVariant(name: string): { model: string; variant: string | null } {
  const m = name.match(/^(.*\S)\s*\(([^()]+)\)\s*$/);
  return m ? { model: m[1]!, variant: m[2]!.trim() } : { model: name.trim(), variant: null };
}

/* ---- Recent searches (this browser only) ---- */

export const RECENT_KEY = "daam-store-recent-v1";
export const MAX_RECENT = 5;

/** Newest first, no duplicates (case-insensitive), at most MAX_RECENT, max 80 chars each. */
export function addRecent(list: string[], query: string, max = MAX_RECENT): string[] {
  const q = query.trim().slice(0, 80);
  if (q === "") return list.slice(0, max);
  const key = q.toLowerCase();
  return [q, ...list.filter((x) => x.toLowerCase() !== key)].slice(0, max);
}

export function readRecent(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(RECENT_KEY);
    const list: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(list)
      ? list.filter((x): x is string => typeof x === "string").slice(0, MAX_RECENT)
      : [];
  } catch {
    return [];
  }
}

export function writeRecent(list: string[]) {
  try {
    window.localStorage.setItem(RECENT_KEY, JSON.stringify(list.slice(0, MAX_RECENT)));
  } catch {
    /* private mode / blocked storage */
  }
}

/** Forget every recent search on this browser. */
export function clearRecent() {
  try {
    window.localStorage.removeItem(RECENT_KEY);
  } catch {
    /* private mode / blocked storage */
  }
}
