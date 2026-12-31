/**
 * Favourites kept on the device (v1). Pure helpers; the React provider lives in
 * src/hooks/use-favourites.tsx. Only public catalogue fields are stored.
 */
export type FavouriteKind = "phone" | "listing" | "laptop" | "part";

export interface Favourite {
  kind: FavouriteKind;
  /** slugId for phones/listings, slug for laptops/parts. */
  id: string;
  name: string;
  pricePkr: number;
  image: string | null;
  savedAt: string;
}

export const MAX_FAVOURITES = 200;
const KINDS: readonly FavouriteKind[] = ["phone", "listing", "laptop", "part"];

export function favouriteKey(kind: FavouriteKind, id: string): string {
  return `${kind}:${id}`;
}

export function isFavourite(list: readonly Favourite[], kind: FavouriteKind, id: string): boolean {
  return list.some((f) => f.kind === kind && f.id === id);
}

/** Add (newest first) or remove; capped at MAX_FAVOURITES. */
export function toggleFavourite(
  list: readonly Favourite[],
  item: Omit<Favourite, "savedAt">,
  now: Date,
): Favourite[] {
  if (isFavourite(list, item.kind, item.id)) {
    return list.filter((f) => !(f.kind === item.kind && f.id === item.id));
  }
  return [{ ...item, savedAt: now.toISOString() }, ...list].slice(0, MAX_FAVOURITES);
}

/** Validate data read from storage (it may be old or corrupted). */
export function sanitizeFavourites(raw: unknown): Favourite[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const out: Favourite[] = [];
  for (const v of raw) {
    if (!v || typeof v !== "object") continue;
    const f = v as Record<string, unknown>;
    if (
      !KINDS.includes(f.kind as FavouriteKind) ||
      typeof f.id !== "string" ||
      typeof f.name !== "string" ||
      typeof f.pricePkr !== "number" ||
      !(f.image === null || typeof f.image === "string") ||
      typeof f.savedAt !== "string"
    )
      continue;
    const key = favouriteKey(f.kind as FavouriteKind, f.id);
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({
      kind: f.kind as FavouriteKind,
      id: f.id,
      name: f.name,
      pricePkr: f.pricePkr,
      image: f.image as string | null,
      savedAt: f.savedAt,
    });
  }
  return out.slice(0, MAX_FAVOURITES);
}

/** Route for a saved item. */
export function favouriteHref(f: Pick<Favourite, "kind" | "id">): string {
  switch (f.kind) {
    case "phone":
      return `/phone/${f.id}`;
    case "listing":
      return `/listing/${f.id}`;
    case "laptop":
      return `/laptop/${f.id}`;
    case "part":
      return `/part/${f.id}`;
  }
}
