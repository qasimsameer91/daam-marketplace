import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { readActiveListingForMatch } from "@/lib/data/public-listings";
import { filterListings } from "@/lib/domain/browse";
import { formatPKR } from "@/lib/domain/pricing";
import type { RealListing } from "@/lib/listings/public-listing-map";
import type { Database, Json } from "@/lib/supabase/database.types";
import { savedQuerySchema, toFilters } from "./rules";

/**
 * "A new phone matches your saved search": called with the service role right after a listing
 * goes live (admin approval, or straight to active when pre-moderation is off). Each member gets
 * at most one notification per listing, however many of their searches match. The seller never
 * gets one for their own listing. Never throws: a failed alert must not undo the approval.
 */

type Client = SupabaseClient<Database>;
const MAX_SEARCHES_SCANNED = 5000;

export function listingMatchesQuery(listing: RealListing, query: unknown, now: Date): boolean {
  const parsed = savedQuerySchema.safeParse(query);
  if (!parsed.success || Object.keys(parsed.data).length === 0) return false;
  return filterListings([listing], toFilters(parsed.data), now, []).length > 0;
}

export async function notifySavedSearchMatches(
  admin: Client,
  ref: { id: string } | { shortId: string },
  now = new Date(),
): Promise<number> {
  try {
    const listing = await readActiveListingForMatch(admin, ref);
    if (!listing) return 0;
    const { data: searches, error } = await admin
      .from("saved_searches")
      .select("id, user_id, query")
      .eq("notify", true)
      .limit(MAX_SEARCHES_SCANNED);
    if (error || !searches?.length) return 0;

    const users = new Map<string, string>();
    for (const s of searches) {
      if (!s.user_id || s.user_id === listing.sellerId || users.has(s.user_id)) continue;
      if (listingMatchesQuery(listing, s.query, now)) users.set(s.user_id, s.id);
    }
    if (users.size === 0) return 0;

    const title = `${listing.modelName} ${listing.variantLabel}`.trim();
    const rows = [...users].map(([userId, searchId]) => ({
      user_id: userId,
      type: "saved_search_match",
      title,
      body: formatPKR(listing.pricePkr),
      link: listing.href,
      data: { listing_id: listing.id, saved_search_id: searchId } as Json,
    }));
    const { error: insertError } = await admin.from("notifications").insert(rows);
    return insertError ? 0 : rows.length;
  } catch {
    return 0;
  }
}
