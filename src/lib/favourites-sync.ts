/**
 * Marketplace favourites saved to the signed-in user's account (`favorites` table, the same one
 * pakfon.com uses), under row level security: a user reads, adds and removes only their own rows,
 * and can only save an active listing. Store phones, laptops and parts stay on the device.
 */
import { supabase } from "@/lib/supabase";
import type { Favourite } from "@/lib/domain/favourites";

/** Listing slugIds are `<slug>-<shortId>`. */
export function shortIdOf(slugId: string): string | null {
  const i = slugId.lastIndexOf("-");
  const id = i >= 0 ? slugId.slice(i + 1) : "";
  return id.length > 0 ? id : null;
}

async function listingIdFor(slugId: string): Promise<string | null> {
  const shortId = shortIdOf(slugId);
  if (!supabase || !shortId) return null;
  const { data, error } = await supabase
    .from("listings")
    .select("id")
    .eq("short_id", shortId)
    .maybeSingle();
  if (error || !data) return null;
  return (data as { id: string }).id;
}

/** The account's saved listings, newest first. */
export async function fetchRemoteFavourites(userId: string): Promise<Favourite[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("favorites")
    .select("created_at, listings(slug, short_id, title, price_pkr)")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(200);
  if (error || !Array.isArray(data)) return [];
  const out: Favourite[] = [];
  for (const row of data as unknown[]) {
    const r = row as {
      created_at?: string | null;
      listings?: { slug: string; short_id: string; title: string; price_pkr: number } | null;
    };
    const l = r.listings;
    if (!l) continue;
    out.push({
      kind: "listing",
      id: `${l.slug}-${l.short_id}`,
      name: l.title,
      pricePkr: l.price_pkr,
      image: null,
      savedAt: r.created_at ?? new Date().toISOString(),
    });
  }
  return out;
}

export async function saveRemoteFavourite(userId: string, slugId: string): Promise<boolean> {
  const listingId = await listingIdFor(slugId);
  if (!supabase || !listingId) return false;
  const { error } = await supabase
    .from("favorites")
    .upsert(
      { user_id: userId, listing_id: listingId },
      { onConflict: "user_id,listing_id", ignoreDuplicates: true },
    );
  return !error;
}

export async function removeRemoteFavourite(userId: string, slugId: string): Promise<boolean> {
  const listingId = await listingIdFor(slugId);
  if (!supabase || !listingId) return false;
  const { error } = await supabase
    .from("favorites")
    .delete()
    .eq("user_id", userId)
    .eq("listing_id", listingId);
  return !error;
}

/** Device list + account list, one entry per item, the device's copy (with its image) first. */
export function mergeFavourites(
  local: readonly Favourite[],
  remote: readonly Favourite[],
): Favourite[] {
  const seen = new Set(local.map((f) => `${f.kind}:${f.id}`));
  return [...local, ...remote.filter((f) => !seen.has(`${f.kind}:${f.id}`))].sort((a, b) =>
    b.savedAt.localeCompare(a.savedAt),
  );
}
