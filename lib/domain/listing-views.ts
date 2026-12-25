/**
 * Listing view stats for the free shop dashboard. Pure helpers: no I/O, no personal data.
 * A "row" is one day's view count for one listing, the shape the `daam-stats` D1 table keeps
 * (`views(day, pid, n)`).
 */

export interface ViewRow {
  /** ISO day, `YYYY-MM-DD` (UTC). */
  day: string;
  /** Counter id, see `listingViewId`. */
  pid: string;
  n: number;
}

/** Longest window the dashboard shows (and the worker's `/trending` allows). */
export const MAX_VIEW_DAYS = 30;

/** Counter id for a marketplace listing. Prefixed so it never collides with a store phone slug. */
export function listingViewId(shortId: string): string {
  return `listing-${shortId.toLowerCase()}`;
}

/** `days` ISO day keys ending on `end` (UTC), oldest first. */
export function dayKeys(end: Date, days: number): string[] {
  const n = Math.max(0, Math.floor(days));
  const base = Date.UTC(end.getUTCFullYear(), end.getUTCMonth(), end.getUTCDate());
  return Array.from({ length: n }, (_, i) =>
    new Date(base - (n - 1 - i) * 86_400_000).toISOString().slice(0, 10),
  );
}

/**
 * Daily series per counter id, aligned to `dayKeys(end, days)`. Rows for ids not in `pids` are
 * dropped, so a seller's numbers can only ever contain their own listings.
 */
export function buildSeries(
  rows: readonly ViewRow[],
  pids: readonly string[],
  end: Date,
  days: number,
): Map<string, number[]> {
  const keys = dayKeys(end, days);
  const index = new Map(keys.map((k, i) => [k, i]));
  const series = new Map(pids.map((pid) => [pid, keys.map(() => 0)]));
  for (const row of rows) {
    const values = series.get(row.pid);
    const i = index.get(row.day);
    if (!values || i === undefined) continue;
    const n = Number.isFinite(row.n) && row.n > 0 ? Math.floor(row.n) : 0;
    values[i] = (values[i] ?? 0) + n;
  }
  return series;
}

/** Sum of the last `lastDays` values (all of them when omitted). */
export function totalViews(values: readonly number[], lastDays?: number): number {
  const slice =
    lastDays === undefined ? values : values.slice(Math.max(0, values.length - lastDays));
  return slice.reduce((sum, v) => sum + v, 0);
}

/** Day-by-day sum of several equal-length series. */
export function sumSeries(list: readonly (readonly number[])[]): number[] {
  const length = Math.max(0, ...list.map((s) => s.length));
  return Array.from({ length }, (_, i) => list.reduce((sum, s) => sum + (s[i] ?? 0), 0));
}

export type TrendDirection = "up" | "down" | "flat" | "new" | "none";

export interface Trend {
  direction: TrendDirection;
  /** Whole-number % change vs the previous window; null for "new" / "none". */
  percent: number | null;
}

/** Last `window` days vs the `window` days before them. */
export function viewTrend(values: readonly number[], window = 7): Trend {
  const current = totalViews(values, window);
  const previous = totalViews(values.slice(0, Math.max(0, values.length - window)), window);
  if (current === 0 && previous === 0) return { direction: "none", percent: null };
  if (previous === 0) return { direction: "new", percent: null };
  const percent = Math.round(((current - previous) / previous) * 100);
  if (percent === 0) return { direction: "flat", percent: 0 };
  return { direction: percent > 0 ? "up" : "down", percent };
}

export interface RankableListing {
  id: string;
  title: string;
  views: number;
}

/** Most viewed first; ties by title so the order is stable. Does not mutate the input. */
export function rankByViews<T extends RankableListing>(items: readonly T[]): T[] {
  return [...items].sort((a, b) => b.views - a.views || a.title.localeCompare(b.title, "en"));
}

/** The most viewed listing, or null when nothing has been viewed yet. */
export function mostViewed<T extends RankableListing>(items: readonly T[]): T | null {
  const top = rankByViews(items)[0];
  return top && top.views > 0 ? top : null;
}

/**
 * SVG polyline points for a sparkline in a `width × height` box (y grows downward). All-zero or
 * empty series sit on the baseline. A small inset keeps the stroke inside the box.
 */
export function sparklinePoints(
  values: readonly number[],
  width: number,
  height: number,
  inset = 2,
): string {
  if (values.length === 0) return "";
  const max = Math.max(...values, 0);
  const usable = Math.max(0, height - inset * 2);
  const step = values.length > 1 ? width / (values.length - 1) : 0;
  const round = (n: number) => Math.round(n * 100) / 100;
  return values
    .map((v, i) => {
      const x = values.length > 1 ? i * step : width / 2;
      const y = max > 0 ? inset + usable - (Math.max(0, v) / max) * usable : height - inset;
      return `${round(x)},${round(y)}`;
    })
    .join(" ");
}

export type ShopTipKey = "photos" | "price" | "battery" | "reply";

export interface TipInput {
  imageCount: number;
  pricePkr: number;
  /** Daam Meter p25–p75, null when there are too few comparables. */
  daamRange: { low: number; high: number } | null;
  brand: string;
  batteryHealth: number | null;
  condition: string;
}

export interface ShopTip {
  key: ShopTipKey;
  /** How many of the seller's listings this tip fits (0 = general advice). */
  count: number;
}

const needsPhotos = (l: TipInput) => l.imageCount < 4;
const outsideRange = (l: TipInput) =>
  l.daamRange !== null && (l.pricePkr < l.daamRange.low || l.pricePkr > l.daamRange.high);
const missingBattery = (l: TipInput) =>
  l.brand === "apple" &&
  l.batteryHealth === null &&
  l.condition !== "brand_new" &&
  l.condition !== "open_box";

/**
 * Plain tips in a fixed order: photos, price, battery (only when an iPhone lacks it), reply.
 * Each says how many listings it fits so the seller knows where to start.
 */
export function shopTips(listings: readonly TipInput[]): ShopTip[] {
  const count = (fn: (l: TipInput) => boolean) => listings.filter(fn).length;
  const battery = count(missingBattery);
  return [
    { key: "photos" as const, count: count(needsPhotos) },
    { key: "price" as const, count: count(outsideRange) },
    ...(battery > 0 ? [{ key: "battery" as const, count: battery }] : []),
    { key: "reply" as const, count: 0 },
  ];
}

/**
 * Deterministic illustrative series (for the "Sample data" layout only — never shown as real
 * numbers). Seeded by the id so the page doesn't change on every render.
 */
export function sampleSeries(seed: string, days: number, level = 1): number[] {
  let h = 2166136261;
  for (const ch of seed) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  const next = () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
  return Array.from({ length: days }, (_, i) => {
    const ramp = 0.6 + (0.8 * i) / Math.max(1, days - 1);
    return Math.max(0, Math.round((2 + next() * 9) * ramp * level));
  });
}
