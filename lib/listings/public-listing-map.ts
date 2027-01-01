import {
  ACCESSORIES,
  BODY_CONDITIONS,
  BOX_STATUSES,
  FUNCTIONAL_ISSUES,
  REPAIRS,
  SCREEN_CONDITIONS,
  WARRANTY_TYPES,
  type Accessory,
  type FunctionalIssue,
  type PhoneCondition,
  type Repair,
} from "@/lib/domain/condition";
import type { DaamBand } from "@/lib/domain/daam-meter";
import type { NetworkLock, PtaCheckSource, PtaRegType, PtaStatus } from "@/lib/domain/pta";
import { listingHref, type MockListing } from "@/lib/mock/marketplace";

/**
 * Maps a real, approved `listings` row (public columns only, plus joined catalogue names and
 * photo paths) to the marketplace card/detail shape the browse, home and listing pages already
 * render. Pure, so it is unit-tested without Supabase.
 *
 * Never carries a phone number or the full IMEI: only `imei_last4`, which is public by design.
 * `isDemo` is always false; sample listings keep `isDemo: true` from lib/mock.
 */

type Named = { slug: string; name: string } | null;
type Place = { slug: string; name_en: string; name_ur: string | null } | null;

export interface PublicListingRow {
  id: string;
  short_id: string;
  slug: string;
  title: string;
  description: string | null;
  price_pkr: number;
  is_negotiable: boolean | null;
  open_to_exchange?: boolean | null;
  pta_status: PtaStatus;
  network_lock: NetworkLock;
  pta_reg_type: PtaRegType | null;
  pta_check_source: PtaCheckSource;
  pta_checked_at: string | null;
  imei_last4: string | null;
  condition: PhoneCondition;
  battery_health: number | null;
  screen_condition: string | null;
  body_condition: string | null;
  box_status: string | null;
  accessories: string[] | null;
  warranty_type: string | null;
  warranty_months_left: number | null;
  repair_history: string[] | null;
  functional_issues: string[] | null;
  purchase_month: string | null;
  custom_brand: string | null;
  custom_model: string | null;
  contact_chat: boolean | null;
  image_count: number | null;
  daam_band: DaamBand | null;
  daam_p25_pkr: number | null;
  daam_p75_pkr: number | null;
  view_count: number | null;
  is_featured: boolean | null;
  published_at: string | null;
  created_at: string | null;
  seller_id: string;
  shop_id: string | null;
  brands: Named;
  models: Named;
  model_variants: { storage_gb: number; ram_gb: number | null } | null;
  model_colors: { name: string } | null;
  cities: Place;
  areas: Place;
  listing_images: { storage_path: string; sort_order: number }[] | null;
}

/** Real listings carry the seller id (for chat) next to the shared marketplace shape. */
export interface RealListing extends MockListing {
  isDemo: false;
  sellerId: string;
  /** Short display name from public_profiles, filled in by the detail page. */
  sellerName?: string | null;
}

const oneOf = <T extends string>(list: readonly T[], value: string | null): T | null =>
  value !== null && (list as readonly string[]).includes(value) ? (value as T) : null;
const someOf = <T extends string>(list: readonly T[], values: string[] | null): T[] =>
  (values ?? []).filter((v): v is T => (list as readonly string[]).includes(v));

function placeName(place: Place, locale: string): string {
  if (!place) return "";
  return locale === "ur" && place.name_ur ? place.name_ur : place.name_en;
}

/** "8/256GB", "256GB" (iPhones keep RAM hidden), or "" for an "Other" phone. */
export function realVariantLabel(variant: PublicListingRow["model_variants"]): string {
  if (!variant) return "";
  return variant.ram_gb ? `${variant.ram_gb}/${variant.storage_gb}GB` : `${variant.storage_gb}GB`;
}

export function toRealListing(
  row: PublicListingRow,
  locale: string,
  imageUrl: (path: string) => string | null,
): RealListing {
  const photos = [...(row.listing_images ?? [])]
    .sort((a, b) => a.sort_order - b.sort_order)
    .map((img) => imageUrl(img.storage_path))
    .filter((url): url is string => Boolean(url));
  const modelName =
    row.models?.name ??
    ([row.custom_brand, row.custom_model].filter(Boolean).join(" ").trim() || row.title);
  const warrantyType = oneOf(WARRANTY_TYPES, row.warranty_type) ?? "none";
  const range =
    row.daam_p25_pkr && row.daam_p75_pkr ? { low: row.daam_p25_pkr, high: row.daam_p75_pkr } : null;
  const publishedAt = row.published_at ?? row.created_at ?? new Date(0).toISOString();
  return {
    id: row.id,
    slug: row.slug,
    shortId: row.short_id,
    href: listingHref(row.slug, row.short_id),
    modelName,
    variantLabel: realVariantLabel(row.model_variants),
    pricePkr: row.price_pkr,
    daamBand: row.daam_band ?? "unknown",
    ptaStatus: row.pta_status,
    networkLock: row.network_lock,
    condition: row.condition,
    batteryHealth: row.battery_health,
    city: placeName(row.cities, locale),
    citySlug: row.cities?.slug ?? "",
    area: row.areas ? placeName(row.areas, locale) : null,
    areaSlug: row.areas?.slug ?? "",
    publishedAt,
    imageUrl: photos[0] ?? null,
    gallery: photos.length ? photos : undefined,
    isDemo: false,
    // Featuring is a paid promotion; CPID listings are never featured (DB constraint too).
    isFeatured: Boolean(row.is_featured) && row.pta_status !== "cpid_patched",
    isFavorited: false,
    verification: null,
    brand: row.brands?.slug ?? "other",
    model: row.models?.slug ?? "",
    storage: row.model_variants?.storage_gb ?? 0,
    ram: row.model_variants?.ram_gb ?? 0,
    color: row.model_colors?.name.trim().toLowerCase() ?? "",
    warranty: warrantyType !== "none",
    box: row.box_status === "box_matching_imei" || row.box_status === "box_not_matching",
    imeiOnFile: Boolean(row.imei_last4),
    // "Checked by Pakfon" only when a moderator checked it on PTA DVS.
    checked: row.pta_check_source === "daam_checked",
    openToExchange: row.open_to_exchange === true,
    sellerUsername: "",
    shopSlug: null,
    sellerId: row.seller_id,
    detail: {
      description: row.description ?? "",
      colorName: row.model_colors?.name ?? "",
      screen: oneOf(SCREEN_CONDITIONS, row.screen_condition),
      body: oneOf(BODY_CONDITIONS, row.body_condition),
      boxStatus: oneOf(BOX_STATUSES, row.box_status),
      accessories: someOf<Accessory>(ACCESSORIES, row.accessories),
      warranty: {
        type: warrantyType,
        monthsLeft: warrantyType === "none" ? null : row.warranty_months_left,
      },
      repairs: someOf<Repair>(REPAIRS, row.repair_history),
      functionalIssues: someOf<FunctionalIssue>(FUNCTIONAL_ISSUES, row.functional_issues),
      purchaseMonth: row.purchase_month,
      imeiLast4: row.imei_last4 ?? "",
      ptaRegType: row.pta_reg_type,
      ptaCheckSource: row.pta_check_source,
      ptaCheckedAt: row.pta_checked_at,
      daamRange: range,
      isNegotiable: row.is_negotiable ?? true,
      // Real listings: chat only. Phone numbers are never on the page, and there is no
      // revealContact flow yet, so WhatsApp / call stay off whatever the seller chose.
      contact: { chat: row.contact_chat !== false, whatsapp: false, call: false },
      imageCount: photos.length,
      viewCount: row.view_count ?? 0,
    },
  };
}

/** Real listings first (newest first as given), then the samples, without mixing the two. */
export function mergeRealFirst<T extends { isDemo?: boolean }>(real: T[], samples: T[]): T[] {
  return [...real.filter((l) => l.isDemo !== true), ...samples];
}

/** Stable "real before sample" ordering on top of any sort (Array.prototype.sort is stable). */
export function realBeforeSample<T extends { isDemo?: boolean }>(items: T[]): T[] {
  return [...items].sort((a, b) => Number(a.isDemo === true) - Number(b.isDemo === true));
}
