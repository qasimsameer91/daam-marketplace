/** "Hot right now" for the Daam Store: shared by the store page and the empty cart. */

export interface HotCandidate {
  id: string;
  slug: string;
  price: number;
  available: boolean;
  image: string | null;
}

/**
 * Most viewed in-stock phones with photos (trending slugs in order), topped up with the priciest
 * in-stock phones with photos while there is little view data.
 */
export function pickHotPhones<T extends HotCandidate>(
  phones: T[],
  trending: string[],
  limit = 8,
): T[] {
  const ok = (p: T | undefined): p is T => p !== undefined && p.available && p.image !== null;
  const bySlug = new Map(phones.map((p) => [p.slug, p]));
  const picked: T[] = [];
  const seen = new Set<string>();
  for (const slug of trending) {
    const p = bySlug.get(slug);
    if (ok(p) && !seen.has(p.id)) {
      picked.push(p);
      seen.add(p.id);
    }
  }
  const fill = phones.filter((p) => ok(p) && !seen.has(p.id)).sort((a, b) => b.price - a.price);
  return [...picked, ...fill].slice(0, limit);
}
