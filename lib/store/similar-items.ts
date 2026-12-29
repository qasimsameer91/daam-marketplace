/**
 * "Similar items" under a laptop or PC part: in-stock items of the same kind at a similar price.
 * Pure; the caller passes the pool (same section, and for PC parts the same category).
 */

export interface SimilarCandidate {
  slug: string;
  brand: string;
  price: number;
  available: boolean;
}

export interface SimilarOptions {
  /** Most items to return (default 8). */
  max?: number;
  /** Price band around the current price, as a fraction (default 0.25 = ±25%). */
  band?: number;
  /** Other brands to make room for, when the closest prices are all one brand (default 2). */
  otherBrands?: number;
}

/**
 * Up to `max` in-stock items within ±`band` of the current price, closest price first, never the
 * current item. If the closest picks would all be the current item's brand, the closest item of
 * up to `otherBrands` other brands is kept in. Items without a price (0) never match.
 */
export function similarItems<T extends SimilarCandidate>(
  current: SimilarCandidate,
  pool: readonly T[],
  { max = 8, band = 0.25, otherBrands = 2 }: SimilarOptions = {},
): T[] {
  if (current.price <= 0 || max <= 0) return [];
  const lo = current.price * (1 - band);
  const hi = current.price * (1 + band);
  const brandOf = (x: SimilarCandidate) => x.brand.toLowerCase();
  const own = brandOf(current);

  const ranked = pool
    .filter(
      (x) =>
        x.slug !== current.slug && x.available && x.price > 0 && x.price >= lo && x.price <= hi,
    )
    .map((x, i) => ({ x, i, d: Math.abs(x.price - current.price) }))
    // Closest price first; ties keep catalogue order.
    .sort((a, b) => a.d - b.d || a.i - b.i);

  // The closest item of each other brand, up to `otherBrands` brands.
  const reserved = new Set<number>();
  const seen = new Set<string>();
  for (const r of ranked) {
    if (seen.size >= Math.min(otherBrands, max)) break;
    const b = brandOf(r.x);
    if (b === own || seen.has(b)) continue;
    seen.add(b);
    reserved.add(r.i);
  }

  const picked = new Set<number>(reserved);
  for (const r of ranked) {
    if (picked.size >= max) break;
    picked.add(r.i);
  }
  return ranked.filter((r) => picked.has(r.i)).map((r) => r.x);
}
