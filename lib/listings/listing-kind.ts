/** What a marketplace listing is: a phone (the `listings` table) or a PC part (`part_listings`). */
export const LISTING_KINDS = ["phone", "pc_part"] as const;
export type ListingKind = (typeof LISTING_KINDS)[number];

export function isListingKind(v: unknown): v is ListingKind {
  return typeof v === "string" && (LISTING_KINDS as readonly string[]).includes(v);
}

/**
 * The kind a /sell link asks for. `?kind=pc_part|phone` wins; a Phone Doctor link
 * (`?model=<slug>`) means a phone; otherwise null and the seller is asked.
 */
export function kindFromSellParams(
  params: Pick<URLSearchParams, "get"> | null,
): ListingKind | null {
  if (!params) return null;
  const kind = params.get("kind");
  if (isListingKind(kind)) return kind;
  return params.get("model") ? "phone" : null;
}
