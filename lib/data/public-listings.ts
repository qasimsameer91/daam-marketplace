import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { cacheLife, cacheTag } from "next/cache";
import { listingImageUrl } from "@/lib/data/my-listings";
import {
  toRealListing,
  type PublicListingRow,
  type RealListing,
} from "@/lib/listings/public-listing-map";
import { SHORT_ID_PATTERN } from "@/lib/listings/listing-identity";
import type { Database } from "@/lib/supabase/database.types";

/**
 * Real, approved marketplace listings for the public pages (browse, home, listing detail).
 *
 * Reads with the anon key only, so RLS decides what is visible (status active/sold, public
 * column grant: no moderation fields, no IMEI except `imei_last4`, and the seller's phone is not
 * on the listings table at all). Without Supabase configured (local/demo) it returns nothing and
 * the pages show only the sample listings, exactly as before.
 */

export const PUBLIC_LISTINGS_TAG = "public-listings";

const COLUMNS =
  `id, short_id, slug, title, description, price_pkr, is_negotiable, open_to_exchange, pta_status,
  network_lock, pta_reg_type, pta_check_source, pta_checked_at, imei_last4, condition,
  battery_health, screen_condition, body_condition, box_status, accessories, warranty_type,
  warranty_months_left, repair_history, functional_issues, purchase_month, custom_brand,
  custom_model, contact_chat, image_count, daam_band, daam_p25_pkr, daam_p75_pkr, view_count,
  is_featured, published_at, created_at, seller_id, shop_id, status,
  brands(slug, name), models(slug, name), model_variants(storage_gb, ram_gb), model_colors(name),
  cities(slug, name_en, name_ur), areas(slug, name_en, name_ur),
  listing_images(storage_path, sort_order)`.replace(/\s+/g, " ");

/**
 * Until the `open_to_exchange` migration is applied, reading that column fails (42703). Then the
 * pages read without it (no "Exchange possible" badge), so a deploy never depends on the order.
 */
const LEGACY_COLUMNS = COLUMNS.replace(" open_to_exchange,", "");
let exchangeColumn = true;
async function withColumns<R extends { error: { code?: string; message?: string } | null }>(
  run: (columns: string) => PromiseLike<R>,
): Promise<R> {
  const first = await run(exchangeColumn ? COLUMNS : LEGACY_COLUMNS);
  const missing =
    first.error &&
    (first.error.code === "42703" || /open_to_exchange/.test(first.error.message ?? ""));
  if (!exchangeColumn || !missing) return first;
  exchangeColumn = false;
  return run(LEGACY_COLUMNS);
}

export type RealListingsResult = { listings: RealListing[]; failed: boolean };

function publicClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  return createClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export function realListingsConfigured(): boolean {
  return Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
}

type Client = NonNullable<ReturnType<typeof publicClient>>;

/** CPID listings are hidden while `allow_cpid_listings` is off; unreadable → hidden (fail safe). */
async function cpidAllowed(client: Client): Promise<boolean> {
  try {
    const { data, error } = await client.rpc("posting_rules");
    if (error || !data?.[0]) return false;
    return data[0].allow_cpid_listings === true;
  } catch {
    return false;
  }
}

function map(rows: unknown[], locale: string): RealListing[] {
  return (rows as (PublicListingRow & { status: string })[]).map((row) => {
    const listing = toRealListing(row, locale, (path) => listingImageUrl(path));
    return row.status === "sold" ? { ...listing, unavailable: true } : listing;
  });
}

/**
 * One listing mapped like the public pages, read with any client (the saved-search alerts use
 * the service role right after approval). Not cached. Null when it isn't active.
 */
export async function readActiveListingForMatch(
  client: SupabaseClient<Database>,
  ref: { id: string } | { shortId: string },
): Promise<RealListing | null> {
  const { data, error } = await withColumns((columns) => {
    const base = client.from("listings").select(columns);
    return ("id" in ref ? base.eq("id", ref.id) : base.eq("short_id", ref.shortId))
      .eq("status", "active")
      .maybeSingle();
  });
  if (error || !data) return null;
  return map([data], "en")[0] ?? null;
}

/** Active, unexpired listings, newest first. Cached for 60 s per locale. */
export async function getRealListings(locale: string, limit = 200): Promise<RealListingsResult> {
  "use cache";
  cacheLife({ revalidate: 60 });
  cacheTag(PUBLIC_LISTINGS_TAG);
  const client = publicClient();
  if (!client) return { listings: [], failed: false };
  try {
    const safeLimit = Math.max(1, Math.min(500, Math.trunc(limit) || 200));
    const hideCpid = !(await cpidAllowed(client));
    const { data, error } = await withColumns((columns) => {
      let query = client
        .from("listings")
        .select(columns)
        .eq("status", "active")
        .or(`expires_at.is.null,expires_at.gt.${new Date().toISOString()}`)
        .order("published_at", { ascending: false, nullsFirst: false })
        .limit(safeLimit);
      if (hideCpid) query = query.neq("pta_status", "cpid_patched");
      return query;
    });
    if (error) return { listings: [], failed: true };
    return { listings: map(data ?? [], locale), failed: false };
  } catch {
    return { listings: [], failed: true };
  }
}

/** One real listing by its short id (active or sold), with the seller's public display name. */
export async function getRealListingByShortId(
  shortId: string,
  locale: string,
): Promise<RealListing | null> {
  "use cache";
  cacheLife({ revalidate: 60 });
  cacheTag(PUBLIC_LISTINGS_TAG);
  if (!SHORT_ID_PATTERN.test(shortId)) return null;
  const client = publicClient();
  if (!client) return null;
  try {
    const { data, error } = await withColumns((columns) =>
      client
        .from("listings")
        .select(columns)
        .eq("short_id", shortId)
        .in("status", ["active", "sold"])
        .maybeSingle(),
    );
    if (error || !data) return null;
    const [listing] = map([data], locale);
    if (!listing) return null;
    if (listing.ptaStatus === "cpid_patched" && !(await cpidAllowed(client))) return null;
    const { data: seller } = await client
      .from("public_profiles")
      .select("display_name")
      .eq("id", listing.sellerId)
      .maybeSingle();
    return { ...listing, sellerName: seller?.display_name?.trim() || null };
  } catch {
    return null;
  }
}
