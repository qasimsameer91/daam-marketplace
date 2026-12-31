import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { memberDetails } from "@/lib/auth/profile-onboarding";
import {
  countListings,
  type CityNames,
  type ListingCounts,
  type ListingStatusValue,
} from "@/lib/domain/account-summary";
import type { Database } from "@/lib/supabase/database.types";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { listingImageUrl } from "./my-listings";

/**
 * The signed-in member's own account, read in real mode with their session (RLS: own profile,
 * own listings, own favourites, own notifications). Nothing here is sample data, and no phone
 * number is ever selected: only whether one is confirmed.
 */
type Client = SupabaseClient<Database>;

export interface CityOption extends CityNames {
  id: number;
}

export interface MyAccount {
  displayName: string;
  username: string | null;
  bio: string | null;
  locale: "en" | "ur";
  email: string | null;
  city: CityOption | null;
  phoneConfirmed: boolean;
  needsOnboarding: boolean;
}

export interface MyAccountOverview extends MyAccount {
  listings: ListingCounts;
  favorites: number;
}

export type AccountResult<T> = { kind: "signed_out" } | { kind: "error" } | { kind: "ok"; data: T };

type CityRow = { id: number; slug: string; name_en: string; name_ur: string };

const toCity = (row: CityRow): CityOption => ({
  id: row.id,
  slug: row.slug,
  nameEn: row.name_en,
  nameUr: row.name_ur,
});

async function readCity(client: Client, id: number | null): Promise<CityOption | null | "error"> {
  if (id == null) return null;
  const { data, error } = await client
    .from("cities")
    .select("id, slug, name_en, name_ur")
    .eq("id", id)
    .maybeSingle();
  if (error) return "error";
  return data ? toCity(data as CityRow) : null;
}

type AuthUser = { id: string; email?: string | null; user_metadata?: Record<string, unknown> };

async function readAccountFor(client: Client, user: AuthUser): Promise<AccountResult<MyAccount>> {
  const { data: profile, error } = await client
    .from("profiles")
    .select("display_name, username, bio, locale, city_id, phone_verified_at")
    .eq("id", user.id)
    .maybeSingle();
  if (error) return { kind: "error" };
  const details = memberDetails(user.user_metadata, profile ?? null);
  const city = await readCity(client, details.cityId);
  if (city === "error") return { kind: "error" };
  return {
    kind: "ok",
    data: {
      displayName: details.displayName,
      username: profile?.username ?? null,
      bio: profile?.bio ?? null,
      locale: profile?.locale === "ur" ? "ur" : "en",
      email: user.email ?? null,
      city,
      phoneConfirmed: Boolean(profile?.phone_verified_at),
      needsOnboarding: details.needsOnboarding,
    },
  };
}

/** Profile + city of the signed-in member. Falls back to the name/city saved at onboarding. */
export async function readMyAccount(client: Client): Promise<AccountResult<MyAccount>> {
  const { data: auth, error: authError } = await client.auth.getUser();
  const user = auth?.user;
  if (authError || !user) return { kind: "signed_out" };
  return readAccountFor(client, user);
}

/** Dashboard overview: the profile plus counts of the member's own listings and favourites. */
export async function readMyAccountOverview(
  client: Client,
): Promise<AccountResult<MyAccountOverview>> {
  const { data: auth, error: authError } = await client.auth.getUser();
  const user = auth?.user;
  if (authError || !user) return { kind: "signed_out" };
  const account = await readAccountFor(client, user);
  if (account.kind !== "ok") return account;
  const userId = user.id;
  // Admins/moderators can read every listing (listings_read_moderator): always filter by seller.
  const [listings, favorites] = await Promise.all([
    client.from("listings").select("status").eq("seller_id", userId).limit(1000),
    client
      .from("favorites")
      .select("listing_id", { count: "exact", head: true })
      .eq("user_id", userId),
  ]);
  if (listings.error || favorites.error) return { kind: "error" };
  return {
    kind: "ok",
    data: {
      ...account.data,
      listings: countListings((listings.data ?? []).map((row) => row.status as ListingStatusValue)),
      favorites: favorites.count ?? 0,
    },
  };
}

/** Every city, for the Settings picker (public catalogue table). */
export async function readCities(client: Client): Promise<CityOption[] | null> {
  const { data, error } = await client
    .from("cities")
    .select("id, slug, name_en, name_ur")
    .order("id", { ascending: true });
  if (error || !data) return null;
  return (data as CityRow[]).map(toCity);
}

export interface MyFavorite {
  listingId: string;
  /** Null when the listing is no longer visible (sold and removed, or taken down). */
  listing: {
    title: string;
    href: string;
    pricePkr: number;
    coverUrl: string | null;
    status: string;
  } | null;
}

type FavoriteListingRow = {
  id: string;
  short_id: string;
  slug: string;
  title: string;
  price_pkr: number;
  status: string;
  cover_image_path: string | null;
};

/** The member's saved listings (favorites → listings, both under RLS). */
export async function readMyFavorites(client: Client): Promise<AccountResult<MyFavorite[]>> {
  const { data: auth, error: authError } = await client.auth.getUser();
  const userId = auth?.user?.id;
  if (authError || !userId) return { kind: "signed_out" };
  const { data: rows, error } = await client
    .from("favorites")
    .select("listing_id, created_at")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(100);
  if (error) return { kind: "error" };
  const ids = (rows ?? []).map((row) => row.listing_id);
  if (ids.length === 0) return { kind: "ok", data: [] };
  const { data: listings, error: listingError } = await client
    .from("listings")
    .select("id, short_id, slug, title, price_pkr, status, cover_image_path")
    .in("id", ids);
  if (listingError) return { kind: "error" };
  const byId = new Map(
    ((listings ?? []) as FavoriteListingRow[]).map((row) => [row.id, row] as const),
  );
  return {
    kind: "ok",
    data: ids.map((listingId) => {
      const row = byId.get(listingId);
      return {
        listingId,
        listing: row
          ? {
              title: row.title,
              href: `/listing/${row.slug}-${row.short_id}`,
              pricePkr: row.price_pkr,
              coverUrl: listingImageUrl(row.cover_image_path),
              status: row.status,
            }
          : null,
      };
    }),
  };
}

export interface MyNotification {
  id: string;
  type: string;
  title: string;
  body: string | null;
  link: string | null;
  senderName: string | null;
  read: boolean;
  createdAt: string | null;
}

/** Only internal links are followed from a notification (they are written by DB triggers). */
export function safeNotificationLink(link: string | null): string | null {
  if (!link || !link.startsWith("/") || link.startsWith("//") || link.includes("\\")) return null;
  return link;
}

export async function readMyNotifications(
  client: Client,
): Promise<AccountResult<MyNotification[]>> {
  const { data: auth, error: authError } = await client.auth.getUser();
  const userId = auth?.user?.id;
  if (authError || !userId) return { kind: "signed_out" };
  const { data, error } = await client
    .from("notifications")
    .select("id, type, title, body, link, data, read_at, created_at")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(50);
  if (error) return { kind: "error" };
  return {
    kind: "ok",
    data: (data ?? []).map((row) => {
      const extra =
        row.data && typeof row.data === "object" && !Array.isArray(row.data) ? row.data : {};
      const sender = (extra as Record<string, unknown>).sender_name;
      return {
        id: row.id,
        type: row.type,
        title: row.title,
        body: row.body,
        link: safeNotificationLink(row.link),
        senderName: typeof sender === "string" && sender.trim() ? sender.trim() : null,
        read: row.read_at != null,
        createdAt: row.created_at,
      };
    }),
  };
}

const configured = () =>
  Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

async function withClient<T>(
  read: (client: Client) => Promise<AccountResult<T>>,
): Promise<AccountResult<T>> {
  if (!configured()) return { kind: "error" };
  try {
    return await read(await createServerSupabaseClient());
  } catch {
    return { kind: "error" };
  }
}

export const getMyAccountOverview = () => withClient(readMyAccountOverview);
export const getMyFavorites = () => withClient(readMyFavorites);
export const getMyNotifications = () => withClient(readMyNotifications);

/** Settings: the profile and the city list in one read. */
export async function getMySettings(): Promise<
  AccountResult<{ account: MyAccount; cities: CityOption[] }>
> {
  return withClient(async (client) => {
    const account = await readMyAccount(client);
    if (account.kind !== "ok") return account;
    const cities = await readCities(client);
    if (!cities) return { kind: "error" };
    return { kind: "ok", data: { account: account.data, cities } };
  });
}
