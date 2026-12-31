import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { listingImageUrl } from "@/lib/data/my-listings";
import type { Database } from "@/lib/supabase/database.types";
import { createServerSupabaseClient } from "@/lib/supabase/server";

/**
 * Admin console reads, with the signed-in staff member's own session: RLS decides what comes
 * back (listings_read_moderator, reports_read_moderator, profiles_read_admin, settings_read_admin
 * all check `profiles.role` in the database, never JWT claims). No phone number or IMEI is ever
 * selected here: members' phones are reported as "confirmed or not" only.
 */

type Client = SupabaseClient<Database>;
type ListingStatus = Database["public"]["Enums"]["listing_status"];
type ReportStatus = Database["public"]["Enums"]["report_status"];
type ReportReason = Database["public"]["Enums"]["report_reason"];
type UserRole = Database["public"]["Enums"]["user_role"];

export type AdminViewer =
  | { state: "unconfigured" }
  | { state: "signed_out" }
  /** Signed in with the admin flag, but the database has no staff role for this account yet. */
  | { state: "no_db_role" }
  | { state: "error" }
  | { state: "ok"; client: Client; userId: string; isAdmin: boolean };

export async function getAdminViewer(): Promise<AdminViewer> {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    return { state: "unconfigured" };
  }
  try {
    const client = await createServerSupabaseClient();
    const { data, error } = await client.auth.getUser();
    if (error || !data.user) return { state: "signed_out" };
    const [moderator, admin] = await Promise.all([
      client.rpc("is_moderator"),
      client.rpc("is_admin"),
    ]);
    if (moderator.error || admin.error) return { state: "error" };
    if (moderator.data !== true) return { state: "no_db_role" };
    return { state: "ok", client, userId: data.user.id, isAdmin: admin.data === true };
  } catch {
    return { state: "error" };
  }
}

export interface QueueRow {
  id: string;
  title: string;
  status: ListingStatus;
  pricePkr: number;
  ptaStatus: Database["public"]["Enums"]["pta_status"];
  sellerName: string | null;
  city: string | null;
  coverUrl: string | null;
  imageCount: number;
  createdAt: string | null;
  /** Only for on_hold rows (duplicate / stolen IMEI checks), from moderation_listing(). */
  holdReasons: string[];
  href: string;
}

/** Listings waiting for a decision, oldest first (first in, first reviewed). */
export async function readModerationQueue(client: Client, limit = 100): Promise<QueueRow[]> {
  const { data, error } = await client
    .from("listings")
    .select(
      "id, slug, short_id, title, status, price_pkr, pta_status, seller_id, cover_image_path, image_count, created_at, cities(name_en)",
    )
    .in("status", ["pending_review", "on_hold"])
    .order("created_at", { ascending: true })
    .limit(limit);
  if (error) throw new Error("queue");
  const rows = data ?? [];
  const sellers = await displayNames(client, [...new Set(rows.map((r) => r.seller_id))]);
  const holds = new Map<string, string[]>();
  await Promise.all(
    rows
      .filter((r) => r.status === "on_hold")
      .slice(0, 30)
      .map(async (r) => {
        const { data: full } = await client.rpc("moderation_listing", { p_listing_id: r.id });
        const reasons = (full as { hold_reasons: string[] | null }[] | null)?.[0]?.hold_reasons;
        holds.set(r.id, reasons ?? []);
      }),
  );
  return rows.map((r) => ({
    id: r.id,
    title: r.title,
    status: r.status,
    pricePkr: r.price_pkr,
    ptaStatus: r.pta_status,
    sellerName: sellers.get(r.seller_id) ?? null,
    city: (r.cities as { name_en: string } | null)?.name_en ?? null,
    coverUrl: listingImageUrl(r.cover_image_path),
    imageCount: r.image_count ?? 0,
    createdAt: r.created_at,
    holdReasons: holds.get(r.id) ?? [],
    href: `/listing/${r.slug}-${r.short_id}`,
  }));
}

/** Display names: every profile for admins (profiles_read_admin), else the public view. */
async function displayNames(client: Client, ids: string[]): Promise<Map<string, string>> {
  const names = new Map<string, string>();
  if (!ids.length) return names;
  const { data } = await client.from("profiles").select("id, display_name").in("id", ids);
  for (const p of data ?? []) if (p.display_name?.trim()) names.set(p.id, p.display_name.trim());
  const missing = ids.filter((id) => !names.has(id));
  if (missing.length) {
    const { data: pub } = await client
      .from("public_profiles")
      .select("id, display_name")
      .in("id", missing);
    for (const p of pub ?? []) if (p.id && p.display_name?.trim()) names.set(p.id, p.display_name);
  }
  return names;
}

export interface AdminMember {
  id: string;
  displayName: string;
  username: string | null;
  role: UserRole;
  accountType: Database["public"]["Enums"]["account_type"];
  phoneConfirmed: boolean;
  isSuspended: boolean;
  suspendedReason: string | null;
  createdAt: string | null;
  liveListings: number;
}

/** Members, newest first (admins only: profiles_read_admin). Phone numbers are never selected. */
export async function readMembers(client: Client, limit = 200): Promise<AdminMember[]> {
  const { data, error } = await client
    .from("profiles")
    .select(
      "id, display_name, username, role, account_type, phone_verified_at, is_suspended, suspended_reason, created_at",
    )
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error) throw new Error("members");
  const rows = data ?? [];
  const counts = new Map<string, number>();
  if (rows.length) {
    const { data: live } = await client
      .from("listings")
      .select("seller_id")
      .in("status", ["pending_review", "active", "on_hold"])
      .in(
        "seller_id",
        rows.map((r) => r.id),
      );
    for (const l of live ?? []) counts.set(l.seller_id, (counts.get(l.seller_id) ?? 0) + 1);
  }
  return rows.map((r) => ({
    id: r.id,
    displayName: r.display_name,
    username: r.username,
    role: r.role,
    accountType: r.account_type,
    phoneConfirmed: Boolean(r.phone_verified_at),
    isSuspended: r.is_suspended === true,
    suspendedReason: r.suspended_reason,
    createdAt: r.created_at,
    liveListings: counts.get(r.id) ?? 0,
  }));
}

export interface AdminReport {
  id: string;
  targetType: Database["public"]["Enums"]["report_target"];
  reason: ReportReason;
  details: string | null;
  status: ReportStatus;
  createdAt: string | null;
  resolutionNote: string | null;
  listingTitle: string | null;
  listingHref: string | null;
}

export async function readReports(client: Client, limit = 100): Promise<AdminReport[]> {
  const { data, error } = await client
    .from("reports")
    .select("id, target_type, listing_id, reason, details, status, created_at, resolution_note")
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error) throw new Error("reports");
  const rows = data ?? [];
  const ids = [...new Set(rows.map((r) => r.listing_id).filter((id): id is string => !!id))];
  const listings = new Map<string, { title: string; href: string }>();
  if (ids.length) {
    const { data: found } = await client
      .from("listings")
      .select("id, title, slug, short_id")
      .in("id", ids);
    for (const l of found ?? []) {
      listings.set(l.id, { title: l.title, href: `/listing/${l.slug}-${l.short_id}` });
    }
  }
  // Open first, then the rest; newest first inside each group.
  const rank = (s: ReportStatus) => (s === "open" ? 0 : s === "reviewing" ? 1 : 2);
  return rows
    .map((r) => {
      const listing = r.listing_id ? listings.get(r.listing_id) : undefined;
      return {
        id: r.id,
        targetType: r.target_type,
        reason: r.reason,
        details: r.details,
        status: r.status,
        createdAt: r.created_at,
        resolutionNote: r.resolution_note,
        listingTitle: listing?.title ?? null,
        listingHref: listing?.href ?? null,
      };
    })
    .sort((a, b) => rank(a.status) - rank(b.status));
}

/** The marketplace rules the Settings page edits (plan §16), with their safe defaults. */
export const SETTING_DEFAULTS = {
  phone_required_to_post: true,
  premoderation_enabled: true,
  allow_cpid_listings: false,
  max_free_listings_individual: 3,
  listing_expiry_days: 30,
} as const;
export type SettingKey = keyof typeof SETTING_DEFAULTS;
export type AdminSettings = {
  [K in SettingKey]: (typeof SETTING_DEFAULTS)[K] extends boolean ? boolean : number;
};

export function parseSettings(rows: { key: string; value: unknown }[]): AdminSettings {
  const get = (key: string) => rows.find((r) => r.key === key)?.value;
  const bool = (key: SettingKey) => {
    const v = get(key);
    return typeof v === "boolean" ? v : (SETTING_DEFAULTS[key] as boolean);
  };
  const int = (key: SettingKey) => {
    const v = get(key);
    return typeof v === "number" && Number.isInteger(v) ? v : (SETTING_DEFAULTS[key] as number);
  };
  return {
    phone_required_to_post: bool("phone_required_to_post"),
    premoderation_enabled: bool("premoderation_enabled"),
    allow_cpid_listings: bool("allow_cpid_listings"),
    max_free_listings_individual: int("max_free_listings_individual"),
    listing_expiry_days: int("listing_expiry_days"),
  };
}

export async function readSettings(client: Client): Promise<AdminSettings> {
  const { data, error } = await client
    .from("app_settings")
    .select("key, value")
    .in("key", Object.keys(SETTING_DEFAULTS));
  if (error) throw new Error("settings");
  return parseSettings(data ?? []);
}

export interface AdminOverview {
  liveListings: number;
  pendingReview: number;
  onHold: number;
  openReports: number;
  members: number | null;
  suspended: number | null;
}

async function count(
  query: PromiseLike<{ count: number | null; error: unknown }>,
): Promise<number | null> {
  const { count: n, error } = await query;
  return error ? null : (n ?? 0);
}

export async function readOverview(client: Client, isAdmin: boolean): Promise<AdminOverview> {
  const head = { count: "exact" as const, head: true };
  const [liveListings, pendingReview, onHold, openReports, members, suspended] = await Promise.all([
    count(client.from("listings").select("id", head).eq("status", "active")),
    count(client.from("listings").select("id", head).eq("status", "pending_review")),
    count(client.from("listings").select("id", head).eq("status", "on_hold")),
    count(client.from("reports").select("id", head).in("status", ["open", "reviewing"])),
    isAdmin ? count(client.from("profiles").select("id", head)) : Promise.resolve(null),
    isAdmin
      ? count(client.from("profiles").select("id", head).eq("is_suspended", true))
      : Promise.resolve(null),
  ]);
  return {
    liveListings: liveListings ?? 0,
    pendingReview: pendingReview ?? 0,
    onHold: onHold ?? 0,
    openReports: openReports ?? 0,
    members,
    suspended,
  };
}
