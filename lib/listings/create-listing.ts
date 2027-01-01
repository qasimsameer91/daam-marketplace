import type { SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";
import { completionScore } from "@/lib/domain/listing-completion";
import { sealImei, type ImeiKeys, type SealedImei } from "@/lib/security/imei";
import type { Database } from "@/lib/supabase/database.types";
import {
  MAX_PHOTOS,
  OTHER_BRAND,
  createListingSchema,
  type ListingValues,
} from "@/lib/validation/listing";
import type {
  CreateListingResult,
  CreatedListing,
  SellActionErrorCode,
  SellActionFailure,
} from "./create-listing-result";
import {
  LISTING_IMAGES_BUCKET,
  deriveShortId,
  listingPhotoPath,
  listingSlug,
  listingTitle,
} from "./listing-identity";

/**
 * Create a real listing from the sell wizard (Phase 6 Part A, behind NEXT_PUBLIC_AUTH_MODE=real).
 *
 * Order, chosen to fit the RLS rules in supabase/migrations:
 * 1. Insert the listing as `draft` with the seller's session client (listings_insert_own only
 *    allows draft / pending_review rows the seller owns).
 * 2. Insert listing_images rows with the session client (listing_images_insert_owner needs the
 *    listing to still be a draft and the path to start with the seller's id). The photos were
 *    already re-encoded and uploaded by `uploadListingPhoto` to `<uid>/<submissionKey>/<id>.webp`.
 * 3. Service role: listing_private (no client access at all), and the server-owned columns
 *    the seller may not write (cover_image_path, image_count, completion_score, hold_reasons).
 * 4. Session client: draft → pending_review (the only owner transition the trigger allows).
 *    Risk holds go to on_hold and premoderation off goes to active, both with the service role.
 *
 * Idempotent: the short id is derived from (seller, submissionKey), so a retry finds the listing
 * a previous attempt finished and returns it, or removes a half-finished draft and starts again.
 * Any failure after step 1 deletes the draft (cascade) and the uploaded files.
 */

type Client = SupabaseClient<Database>;
type ListingInsert = Database["public"]["Tables"]["listings"]["Insert"];
type ListingStatus = Database["public"]["Enums"]["listing_status"];

export interface CreateListingDeps {
  /** Session client (anon key + the seller's cookies). Seller writes go through RLS. */
  user: Client;
  /** Service-role client, server only. */
  admin: Client;
  imeiKeys: ImeiKeys;
  now?: Date;
}

/** Statuses that count as a live listing (cap, duplicate IMEI). */
export const LIVE_STATUSES = ["pending_review", "active", "on_hold"] as const;
const DEFAULT_MAX_INDIVIDUAL = 3;
const DEFAULT_EXPIRY_DAYS = 30;

const ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const requestSchema = z.object({
  submissionKey: z.string().regex(ID),
  values: z.record(z.string(), z.unknown()),
  photos: z
    .array(
      z.object({
        id: z.string().regex(ID),
        width: z.number().int().min(1).max(10_000),
        height: z.number().int().min(1).max(10_000),
      }),
    )
    .max(MAX_PHOTOS),
});

class StepError extends Error {
  constructor(
    public readonly code: SellActionErrorCode,
    public readonly extra: Partial<SellActionFailure> = {},
  ) {
    super(code);
  }
}

const fail = (code: SellActionErrorCode, extra: Partial<SellActionFailure> = {}) =>
  ({ ok: false, error: code, ...extra }) as const;

/** Throw a generic save failure on any Supabase error; never echo DB messages to the client. */
type Response = { data: unknown; error: unknown };
type Data<R extends Response> = Exclude<R["data"], null>;

function must<R extends Response>(response: R): Data<R> | null {
  if (response.error) throw new StepError("save_failed");
  return (response.data ?? null) as Data<R> | null;
}
/** Like `must` for list queries: never null. */
function rows<R extends { data: unknown[] | null; error: unknown }>(response: R): Data<R> {
  return (must(response) ?? []) as Data<R>;
}
/** Like `must` for `.single()`: a missing row is a failure too. */
function one<R extends Response>(response: R): Data<R> {
  const row = must(response);
  if (row === null) throw new StepError("save_failed");
  return row;
}

interface ResolvedCatalog {
  brandId: number;
  modelId: number | null;
  modelName: string | null;
  supportsBatteryHealth: boolean;
  variantId: number | null;
  colorId: number | null;
  cityId: number;
  areaId: number | null;
}

async function resolveCatalog(db: Client, v: ListingValues): Promise<ResolvedCatalog> {
  const brand = must(
    await db
      .from("brands")
      .select("id, slug")
      .eq("slug", v.brandSlug)
      .eq("is_active", true)
      .maybeSingle(),
  );
  const city = must(await db.from("cities").select("id").eq("slug", v.citySlug).maybeSingle());
  if (!brand || !city) throw new StepError("catalog_mismatch");

  let areaId: number | null = null;
  if (v.areaSlug) {
    const area = must(
      await db
        .from("areas")
        .select("id")
        .eq("city_id", city.id)
        .eq("slug", v.areaSlug)
        .maybeSingle(),
    );
    areaId = area?.id ?? null;
  }

  if (v.brandSlug === OTHER_BRAND) {
    return {
      brandId: brand.id,
      modelId: null,
      modelName: null,
      supportsBatteryHealth: false,
      variantId: null,
      colorId: null,
      cityId: city.id,
      areaId,
    };
  }

  if (!v.modelSlug || !v.storageGb) throw new StepError("catalog_mismatch");
  const model = must(
    await db
      .from("models")
      .select("id, name, supports_battery_health")
      .eq("brand_id", brand.id)
      .eq("slug", v.modelSlug)
      .eq("is_active", true)
      .maybeSingle(),
  );
  if (!model) throw new StepError("catalog_mismatch");

  const variants = rows(
    await db
      .from("model_variants")
      .select("id, ram_gb")
      .eq("model_id", model.id)
      .eq("storage_gb", v.storageGb)
      .eq("is_active", true),
  );
  // Exact RAM match first; a storage-only match is accepted when it is the only variant.
  const variant =
    variants.find((row) => (row.ram_gb ?? null) === (v.ramGb ?? null)) ??
    (variants.length === 1 ? variants[0] : undefined);
  if (!variant) throw new StepError("catalog_mismatch");

  let colorId: number | null = null;
  const colorName = v.colorName?.trim().toLowerCase();
  if (colorName) {
    const colors = rows(await db.from("model_colors").select("id, name").eq("model_id", model.id));
    colorId = colors.find((c) => c.name.trim().toLowerCase() === colorName)?.id ?? null;
  }

  return {
    brandId: brand.id,
    modelId: model.id,
    modelName: model.name,
    supportsBatteryHealth: model.supports_battery_health ?? false,
    variantId: variant.id,
    colorId,
    cityId: city.id,
    areaId,
  };
}

interface Settings {
  /** `phone_required_to_post` (missing = true): only members with a confirmed phone may post. */
  phoneRequired: boolean;
  allowCpid: boolean;
  maxIndividual: number;
  premoderation: boolean;
  expiryDays: number;
}

async function readSettings(admin: Client): Promise<Settings> {
  const settingRows = rows(
    await admin
      .from("app_settings")
      .select("key, value")
      .in("key", [
        "allow_cpid_listings",
        "max_free_listings_individual",
        "premoderation_enabled",
        "listing_expiry_days",
        "phone_required_to_post",
      ]),
  );
  const get = (key: string) => settingRows.find((r) => r.key === key)?.value;
  const bool = (value: unknown, fallback: boolean) =>
    typeof value === "boolean"
      ? value
      : value === "true"
        ? true
        : value === "false"
          ? false
          : fallback;
  const int = (value: unknown, fallback: number) => {
    const n = typeof value === "number" ? value : typeof value === "string" ? Number(value) : NaN;
    return Number.isInteger(n) && n > 0 ? n : fallback;
  };
  return {
    // Fail safe: without a readable setting, the old rule (verified phone needed) applies.
    phoneRequired: bool(get("phone_required_to_post"), true),
    allowCpid: bool(get("allow_cpid_listings"), true),
    maxIndividual: int(get("max_free_listings_individual"), DEFAULT_MAX_INDIVIDUAL),
    // Fail safe: without a readable setting, new listings wait for review.
    premoderation: bool(get("premoderation_enabled"), true),
    expiryDays: int(get("listing_expiry_days"), DEFAULT_EXPIRY_DAYS),
  };
}

/** Duplicate IMEI on a live listing (own → refuse, someone else's → hold) and stolen registry. */
async function imeiRisk(admin: Client, sellerId: string, hashes: string[]) {
  const [first, second, stolen] = await Promise.all([
    admin.from("listing_private").select("listing_id").in("imei1_hash", hashes),
    admin.from("listing_private").select("listing_id").in("imei2_hash", hashes),
    admin
      .from("stolen_device_reports")
      .select("id")
      .in("imei_hash", hashes)
      .neq("status", "rejected")
      .limit(1),
  ]);
  const ids = [...new Set([...rows(first), ...rows(second)].map((r) => r.listing_id))];
  const holds: string[] = [];
  if (ids.length) {
    const live = rows(
      await admin
        .from("listings")
        .select("id, seller_id, status")
        .in("id", ids)
        .in("status", [...LIVE_STATUSES]),
    );
    if (live.some((row) => row.seller_id === sellerId)) throw new StepError("already_listed");
    if (live.length) holds.push("duplicate_imei");
  }
  if (rows(stolen).length) holds.push("stolen_imei");
  return holds;
}

function created(row: {
  short_id: string;
  slug: string;
  title: string;
  status: ListingStatus;
}): CreatedListing {
  const status =
    row.status === "active" || row.status === "on_hold" ? row.status : ("pending_review" as const);
  return { shortId: row.short_id, slug: row.slug, title: row.title, status };
}

export async function createListingCore(
  deps: CreateListingDeps,
  raw: unknown,
): Promise<CreateListingResult> {
  const now = deps.now ?? new Date();
  const request = requestSchema.safeParse(raw);
  if (!request.success) return fail("invalid");
  const { submissionKey, photos } = request.data;

  const { data: auth } = await deps.user.auth.getUser();
  const sellerId = auth?.user?.id;
  if (!sellerId) return fail("not_signed_in");

  const shortId = deriveShortId(sellerId, submissionKey);
  const paths = photos.map((p) => listingPhotoPath(sellerId, submissionKey, p.id));
  let listingId: string | null = null;
  let keepPhotos = false;

  try {
    const profile = must(
      await deps.user
        .from("profiles")
        .select("id, account_type, is_suspended, phone_e164, phone_verified_at")
        .eq("id", sellerId)
        .maybeSingle(),
    );
    if (!profile) throw new StepError("no_profile");
    if (profile.is_suspended) throw new StepError("suspended");

    // Retry of a submit that already finished: hand back the same listing.
    const previous = must(
      await deps.user
        .from("listings")
        .select("id, short_id, slug, title, status")
        .eq("seller_id", sellerId)
        .eq("short_id", shortId)
        .maybeSingle(),
    );
    if (previous && previous.status !== "draft") {
      keepPhotos = true;
      return { ok: true, data: created(previous) };
    }
    if (previous) {
      // A half-finished attempt; start it again from a clean slate (photos stay uploaded).
      must(await deps.admin.from("listings").delete().eq("id", previous.id));
    }

    const parsed = createListingSchema({ now }).safeParse({
      ...request.data.values,
      photos: photos.map((p, i) => ({ id: p.id, url: paths[i] })),
    });
    if (!parsed.success) {
      throw new StepError("invalid", {
        issues: parsed.error.issues.map((issue) => ({
          field: String(issue.path[0] ?? ""),
          code: issue.message,
        })),
      });
    }
    const v = parsed.data;

    const settings = await readSettings(deps.admin);
    // A profile alone no longer means a verified phone (profiles exist from sign-up since
    // 20261231120000). Same answer as the wizard's gate: "no_profile" → verify / "opens soon".
    const hasPhone = Boolean(profile.phone_e164 && profile.phone_verified_at);
    if (settings.phoneRequired && !hasPhone) throw new StepError("no_profile");
    if (v.ptaStatus === "cpid_patched" && !settings.allowCpid) {
      throw new StepError("cpid_not_allowed");
    }

    const catalog = await resolveCatalog(deps.user, v);

    let shopId: string | null = null;
    if (profile.account_type === "shop") {
      const shop = must(
        await deps.user.from("shops").select("id").eq("owner_id", sellerId).maybeSingle(),
      );
      shopId = shop?.id ?? null;
    } else {
      // Individuals: at most N live listings (plan §5, app_settings.max_free_listings_individual).
      const { count, error } = await deps.user
        .from("listings")
        .select("id", { count: "exact", head: true })
        .eq("seller_id", sellerId)
        .in("status", [...LIVE_STATUSES]);
      if (error) throw new StepError("save_failed");
      if ((count ?? 0) >= settings.maxIndividual) {
        throw new StepError("listing_limit", { limit: settings.maxIndividual });
      }
    }

    const imei1: SealedImei = sealImei(v.imei1, deps.imeiKeys);
    const imei2: SealedImei | null = v.imei2.trim() ? sealImei(v.imei2, deps.imeiKeys) : null;
    const holds = await imeiRisk(
      deps.admin,
      sellerId,
      imei2 ? [imei1.hash, imei2.hash] : [imei1.hash],
    );

    // Every photo must already be in the seller's upload folder for this submission.
    const folder = `${sellerId}/${submissionKey}`;
    const listed = rows(
      await deps.user.storage.from(LISTING_IMAGES_BUCKET).list(folder, { limit: 100 }),
    );
    const names = new Set(listed.map((f) => f.name));
    if (photos.some((p) => !names.has(`${p.id}.webp`))) throw new StepError("photo_missing");

    const identity = {
      modelName: catalog.modelName,
      customBrand: catalog.modelId ? null : v.customBrand,
      customModel: catalog.modelId ? null : v.customModel,
      storageGb: catalog.modelId ? v.storageGb : null,
      ptaStatus: v.ptaStatus,
      condition: v.condition,
    };
    const hasWarranty = v.warrantyType !== "none";
    const row: ListingInsert = {
      seller_id: sellerId,
      shop_id: shopId,
      short_id: shortId,
      slug: listingSlug(identity),
      status: "draft",
      brand_id: catalog.brandId,
      model_id: catalog.modelId,
      variant_id: catalog.variantId,
      color_id: catalog.colorId,
      custom_brand: catalog.modelId ? null : v.customBrand.trim(),
      custom_model: catalog.modelId ? null : v.customModel.trim(),
      title: listingTitle(identity),
      description: v.description.trim() || null,
      price_pkr: v.pricePkr,
      is_negotiable: v.isNegotiable,
      // Only sent when on, so posting works before the exchange migration is applied.
      ...(v.openToExchange === true ? { open_to_exchange: true } : {}),
      pta_status: v.ptaStatus,
      network_lock: v.networkLock,
      pta_reg_type: v.ptaStatus === "pta_approved" ? v.ptaRegType : null,
      imei_last4: imei1.last4,
      condition: v.condition,
      battery_health: v.batteryHealth,
      screen_condition: v.screen,
      body_condition: v.body,
      box_status: v.boxStatus,
      accessories: v.accessories,
      warranty_type: v.warrantyType,
      warranty_months_left: hasWarranty ? v.warrantyMonths : null,
      repair_history: v.repairs,
      functional_issues: v.functionalIssues,
      purchase_month: v.purchaseMonth ? `${v.purchaseMonth}-01` : null,
      city_id: catalog.cityId,
      area_id: catalog.areaId,
      contact_chat: v.contactChat,
      // Without a confirmed phone there is no number to reveal: chat only.
      contact_whatsapp: hasPhone && v.contactWhatsapp,
      contact_call: hasPhone && v.contactCall,
    };

    const inserted = one(
      await deps.user
        .from("listings")
        .insert(row)
        .select("id, short_id, slug, title, status")
        .single(),
    );
    listingId = inserted.id;
    const insertedId = inserted.id;

    must(
      await deps.user.from("listing_images").insert(
        photos.map((p, i) => ({
          listing_id: insertedId,
          storage_path: paths[i]!,
          width: p.width,
          height: p.height,
          sort_order: i,
        })),
      ),
    );

    must(
      await deps.admin.from("listing_private").insert({
        listing_id: insertedId,
        imei1_enc: imei1.enc,
        imei1_hash: imei1.hash,
        imei2_enc: imei2?.enc ?? null,
        imei2_hash: imei2?.hash ?? null,
      }),
    );

    const score = completionScore({
      photoCount: photos.length,
      descriptionLength: v.description.trim().length,
      batteryHealth: v.batteryHealth,
      supportsBatteryHealth: catalog.supportsBatteryHealth,
      colorName: v.colorName,
      purchaseMonth: v.purchaseMonth,
    }).score;
    must(
      await deps.admin
        .from("listings")
        .update({
          cover_image_path: paths[0] ?? null,
          image_count: photos.length,
          completion_score: score,
          hold_reasons: holds,
        })
        .eq("id", insertedId),
    );

    let status: ListingStatus;
    if (holds.length) {
      status = "on_hold";
      must(await deps.admin.from("listings").update({ status }).eq("id", insertedId));
    } else if (settings.premoderation) {
      status = "pending_review";
      must(await deps.user.from("listings").update({ status }).eq("id", insertedId));
    } else {
      status = "active";
      const expires = new Date(now.getTime() + settings.expiryDays * 86_400_000);
      must(
        await deps.admin
          .from("listings")
          .update({ status, published_at: now.toISOString(), expires_at: expires.toISOString() })
          .eq("id", insertedId),
      );
    }

    keepPhotos = true;
    return { ok: true, data: created({ ...inserted, status }) };
  } catch (error) {
    if (!(error instanceof StepError)) console.error("createListing failed unexpectedly");
    return error instanceof StepError ? fail(error.code, error.extra) : fail("save_failed");
  } finally {
    if (!keepPhotos) await discard(deps.admin, listingId, paths);
  }
}

/** Best-effort cleanup: the draft row (cascades images + private) and the uploaded files. */
async function discard(admin: Client, listingId: string | null, paths: string[]) {
  try {
    if (listingId) await admin.from("listings").delete().eq("id", listingId);
  } catch {
    // ignore: a later retry deletes a leftover draft with the same short id
  }
  try {
    if (paths.length) await admin.storage.from(LISTING_IMAGES_BUCKET).remove(paths);
  } catch {
    // ignore
  }
}
