import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import {
  controlsFor,
  sellerControlSchema,
  type SellerControlResult,
} from "@/lib/listings/seller-control-rules";
import { LISTING_IMAGES_BUCKET } from "@/lib/listings/listing-identity";
import type { Database } from "@/lib/supabase/database.types";

/**
 * A seller's own controls on a real listing: mark sold, change price, renew, delete.
 *
 * The `listings_owner_transition` trigger blocks content edits on a listing that has left draft
 * (so verified facts can't be swapped after approval). These four actions are safe on their own,
 * so they run through the service role after a strict ownership check on the signed-in user:
 * - price: only `price_pkr` changes (same 1,000 to 2,000,000 range as posting), only while active;
 * - sold: active → sold, with `sold_at`;
 * - renew: active or expired → active, expiry moved to now + `listing_expiry_days` (max once a day);
 * - delete: the seller's own row is removed (photos and favourites cascade); photos in storage are
 *   removed best-effort.
 * Every change writes an `audit_log` row with the seller as actor.
 */

type Client = SupabaseClient<Database>;

const DEFAULT_EXPIRY_DAYS = 30;
const RENEW_COOLDOWN_MS = 24 * 60 * 60 * 1000;

async function expiryDays(admin: Client): Promise<number> {
  const { data } = await admin
    .from("app_settings")
    .select("value")
    .eq("key", "listing_expiry_days")
    .maybeSingle();
  const n = typeof data?.value === "number" ? data.value : Number.NaN;
  return Number.isInteger(n) && n >= 1 && n <= 365 ? n : DEFAULT_EXPIRY_DAYS;
}

export async function sellerControlCore(
  deps: { user: Client; admin: Client; now?: Date },
  input: unknown,
): Promise<SellerControlResult> {
  const parsed = sellerControlSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "invalid" };
  const cmd = parsed.data;
  const now = deps.now ?? new Date();

  const { data: auth } = await deps.user.auth.getUser();
  const sellerId = auth?.user?.id;
  if (!sellerId) return { ok: false, error: "not_signed_in" };

  const { data: row, error: readError } = await deps.admin
    .from("listings")
    .select("id, seller_id, status, price_pkr, expires_at")
    .eq("id", cmd.listingId)
    .maybeSingle();
  if (readError) return { ok: false, error: "save_failed" };
  // Someone else's listing reads exactly like a missing one.
  if (!row || row.seller_id !== sellerId) return { ok: false, error: "not_found" };
  if (!controlsFor(row.status).includes(cmd.action)) return { ok: false, error: "not_allowed" };

  const audit = async (action: string, after: Record<string, unknown>) => {
    await deps.admin.from("audit_log").insert({
      actor_id: sellerId,
      action: `listing.seller_${action}`,
      target_type: "listing",
      target_id: row.id,
      before: { status: row.status, price_pkr: row.price_pkr },
      after,
    });
  };

  if (cmd.action === "delete") {
    const { data: images } = await deps.admin
      .from("listing_images")
      .select("storage_path")
      .eq("listing_id", row.id);
    const { error } = await deps.admin
      .from("listings")
      .delete()
      .eq("id", row.id)
      .eq("seller_id", sellerId);
    if (error) return { ok: false, error: "save_failed" };
    const paths = (images ?? [])
      .map((i) => i.storage_path)
      .filter((p): p is string => typeof p === "string" && p.length > 0);
    if (paths.length) {
      await deps.admin.storage
        .from(LISTING_IMAGES_BUCKET)
        .remove(paths)
        .catch(() => undefined);
    }
    await audit("delete", { deleted: true });
    return { ok: true, data: { status: "removed", pricePkr: row.price_pkr, expiresAt: null } };
  }

  let patch: Database["public"]["Tables"]["listings"]["Update"];
  if (cmd.action === "price") {
    if (cmd.pricePkr === row.price_pkr) {
      return {
        ok: true,
        data: { status: row.status, pricePkr: row.price_pkr, expiresAt: row.expires_at },
      };
    }
    patch = { price_pkr: cmd.pricePkr };
  } else if (cmd.action === "sold") {
    patch = { status: "sold", sold_at: now.toISOString() };
  } else {
    // Renew moves the end date only; it never bumps the listing up the newest list. An active
    // listing can be renewed at most once a day (its end date is already at least days - 1 away).
    const days = await expiryDays(deps.admin);
    const ends = row.expires_at ? Date.parse(row.expires_at) : Number.NaN;
    if (
      row.status === "active" &&
      Number.isFinite(ends) &&
      ends - now.getTime() > days * 86_400_000 - RENEW_COOLDOWN_MS
    ) {
      return { ok: false, error: "too_soon" };
    }
    patch = {
      status: "active",
      expires_at: new Date(now.getTime() + days * 86_400_000).toISOString(),
    };
  }

  const { data: saved, error } = await deps.admin
    .from("listings")
    .update(patch)
    .eq("id", row.id)
    .eq("seller_id", sellerId)
    .select("status, price_pkr, expires_at")
    .maybeSingle();
  if (error || !saved) return { ok: false, error: "save_failed" };
  await audit(cmd.action, patch as Record<string, unknown>);
  return {
    ok: true,
    data: { status: saved.status, pricePkr: saved.price_pkr, expiresAt: saved.expires_at },
  };
}
