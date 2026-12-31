/**
 * Read-only JSON API for the Daam mobile app (`/api/app/v1/*`).
 *
 * Query schemas validate what the app sends; response schemas are the public contract. Every
 * route parses its response with these schemas before sending it, and Zod objects strip unknown
 * keys, so a field that is not listed here can never leak (no phone numbers, no full IMEI, no
 * seller contact data, no market/reference prices).
 */
import { z } from "zod";
import { PHONE_CONDITIONS } from "@/lib/domain/condition";
import { DAAM_BANDS } from "@/lib/domain/daam-meter";
import { NETWORK_LOCKS, PTA_STATUSES } from "@/lib/domain/pta";

export const APP_API_VERSION = "v1";
export const MAX_PAGE_SIZE = 50;
export const DEFAULT_PAGE_SIZE = 20;
export const MAX_QUERY_LENGTH = 80;

/* ---------------------------------------------------------------- queries */

/** Empty strings from `?brand=` count as "not set". */
const optionalText = (max: number) =>
  z.preprocess(
    (v) => (typeof v === "string" && v.trim() === "" ? undefined : v),
    z.string().trim().max(max).optional(),
  );
const optionalSlug = z.preprocess(
  (v) => (typeof v === "string" && v.trim() === "" ? undefined : v),
  z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9-]{1,40}$/)
    .optional(),
);
const optionalPrice = z.preprocess(
  (v) => (v === "" || v === undefined ? undefined : v),
  z.coerce.number().int().min(0).max(10_000_000).optional(),
);
const pagination = {
  page: z.preprocess(
    (v) => (v === "" || v === undefined ? undefined : v),
    z.coerce.number().int().min(1).max(1000).default(1),
  ),
  pageSize: z.preprocess(
    (v) => (v === "" || v === undefined ? undefined : v),
    z.coerce.number().int().min(1).max(MAX_PAGE_SIZE).default(DEFAULT_PAGE_SIZE),
  ),
};
const boolFlag = z.preprocess(
  (v) => (v === undefined || v === "" ? undefined : v === "1" || v === "true"),
  z.boolean().default(false),
);

function enumOrUndefined<const T extends readonly [string, ...string[]]>(values: T) {
  return z.preprocess((v) => (v === "" ? undefined : v), z.enum(values).optional());
}

export const STORE_PHONE_SORTS = ["default", "low", "high", "new"] as const;
export const LISTING_SORTS = ["new", "low", "high", "deals"] as const;
export const SECTION_SORTS = ["default", "low", "high"] as const;
export const PART_CATEGORIES = [
  "gpu",
  "cpu",
  "ram",
  "ssd",
  "motherboard",
  "psu",
  "monitor",
] as const;

const priceRange = {
  minPrice: optionalPrice,
  maxPrice: optionalPrice,
};

export const storePhonesQuerySchema = z
  .object({
    q: optionalText(MAX_QUERY_LENGTH),
    brand: optionalSlug,
    condition: enumOrUndefined(PHONE_CONDITIONS),
    ...priceRange,
    inStock: boolFlag,
    sort: enumOrUndefined(STORE_PHONE_SORTS),
    ...pagination,
  })
  .refine((v) => v.minPrice === undefined || v.maxPrice === undefined || v.minPrice <= v.maxPrice, {
    message: "min_above_max",
    path: ["minPrice"],
  });
export type StorePhonesQuery = z.infer<typeof storePhonesQuerySchema>;

export const listingsQuerySchema = z
  .object({
    q: optionalText(MAX_QUERY_LENGTH),
    brand: optionalSlug,
    condition: enumOrUndefined(PHONE_CONDITIONS),
    pta: enumOrUndefined(PTA_STATUSES),
    city: optionalSlug,
    ...priceRange,
    sort: enumOrUndefined(LISTING_SORTS),
    ...pagination,
  })
  .refine((v) => v.minPrice === undefined || v.maxPrice === undefined || v.minPrice <= v.maxPrice, {
    message: "min_above_max",
    path: ["minPrice"],
  });
export type ListingsQuery = z.infer<typeof listingsQuerySchema>;

export const sectionQuerySchema = z.object({
  q: optionalText(MAX_QUERY_LENGTH),
  brand: optionalSlug,
  category: enumOrUndefined(PART_CATEGORIES),
  ...priceRange,
  sort: enumOrUndefined(SECTION_SORTS),
  ...pagination,
});
export type SectionQuery = z.infer<typeof sectionQuerySchema>;

export const suggestQuerySchema = z.object({
  q: z.preprocess((v) => (typeof v === "string" ? v : ""), z.string().max(MAX_QUERY_LENGTH)),
});

/** `/store/phones/<slug>-<shortId>`, `/listings/<slug>-<shortId>`, laptop / part slugs. */
export const slugIdSchema = z
  .string()
  .regex(/^[a-z0-9][a-z0-9-]*$/)
  .max(200);

/* --------------------------------------------------------------- responses */

const pkr = z.number().int().min(0);
const url = z.string().url();
const ptaStatus = z.enum(PTA_STATUSES);
const networkLock = z.enum(NETWORK_LOCKS);
const condition = z.enum(PHONE_CONDITIONS);

export const cardSpecsSchema = z.object({
  storage: z.string().optional(),
  battery: z.string().optional(),
  screen: z.string().optional(),
});

export const storePhoneSummarySchema = z.object({
  id: z.string(),
  slugId: slugIdSchema,
  name: z.string(),
  brand: z.string(),
  brandName: z.string(),
  /** Integer PKR; 0 = price not announced yet. */
  pricePkr: pkr,
  available: z.boolean(),
  comingSoon: z.boolean(),
  condition,
  ptaStatus,
  networkLock,
  /** Card photo: the background-free cut-out when one exists. */
  image: url.nullable(),
  imageIsCutout: z.boolean(),
  specs: cardSpecsSchema,
  fiveG: z.boolean(),
  /** Launch date as YYYYMMDD (00 for unknown month/day); null when unknown. */
  launch: z.number().int().nullable(),
  /** Locale-less web path, e.g. `/store/apple-iphone-17-box-dabc123`. */
  webPath: z.string().startsWith("/"),
});
export type StorePhoneSummary = z.infer<typeof storePhoneSummarySchema>;

export const SPEC_GROUP_IDS = [
  "performance",
  "display",
  "camera",
  "battery",
  "connectivity",
  "body",
  "warranty",
] as const;
export type SpecGroupId = (typeof SPEC_GROUP_IDS)[number];

export const specGroupSchema = z.object({
  group: z.enum(SPEC_GROUP_IDS),
  rows: z.array(z.object({ key: z.string(), value: z.string() })),
});

export const storePhoneDetailSchema = storePhoneSummarySchema.extend({
  /** Original studio photos (never cut-outs), in display order. */
  gallery: z.array(url),
  specGroups: z.array(specGroupSchema),
  colors: z.array(z.object({ name: z.string(), hex: z.string().nullable() })),
  variants: z.array(z.object({ ram: z.number().min(0).nullable(), storage: z.number().min(0) })),
  soldByDaam: z.literal(true),
});
export type StorePhoneDetail = z.infer<typeof storePhoneDetailSchema>;

export const listingSummarySchema = z.object({
  id: z.string(),
  slugId: slugIdSchema,
  title: z.string(),
  variantLabel: z.string(),
  brand: z.string(),
  brandName: z.string(),
  pricePkr: pkr,
  daamBand: z.enum(DAAM_BANDS),
  ptaStatus,
  networkLock,
  condition,
  batteryHealth: z.number().int().min(0).max(100).nullable(),
  city: z.string(),
  publishedAt: z.string(),
  image: url.nullable(),
  /** Demo listing (mock data until the marketplace goes live). */
  isDemo: z.boolean(),
  sellerKind: z.enum(["shop", "individual"]),
  /** Seller verification badge: "shop" (verified shop), "id" (ID checked) or none. */
  verification: z.enum(["shop", "id"]).nullable(),
  webPath: z.string().startsWith("/"),
});
export type ListingSummary = z.infer<typeof listingSummarySchema>;

export const listingDetailSchema = listingSummarySchema.extend({
  gallery: z.array(url),
  description: z.string(),
  colorName: z.string(),
  storageGb: z.number().int(),
  ramGb: z.number().int(),
  screen: z.string(),
  body: z.string(),
  boxStatus: z.string(),
  accessories: z.array(z.string()),
  warranty: z.object({ type: z.string(), monthsLeft: z.number().int().nullable() }),
  repairs: z.array(z.string()),
  functionalIssues: z.array(z.string()),
  purchaseMonth: z.string().nullable(),
  /** Last 4 digits only; the full IMEI is never stored in plain text or returned. */
  imeiLast4: z
    .string()
    .regex(/^\d{4}$/)
    .nullable(),
  ptaRegType: z.string().nullable(),
  /**
   * How to label the PTA status: `daam_checked` only when a moderator checked it on PTA DVS in
   * the last 30 days; otherwise `seller_says`. Never "PTA verified" / "IMEI verified".
   */
  ptaCheck: z.object({
    label: z.enum(["daam_checked", "seller_says"]),
    checkedAt: z.string().nullable(),
  }),
  daamRange: z.object({ low: pkr, high: pkr }).nullable(),
  isNegotiable: z.boolean(),
});
export type ListingDetail = z.infer<typeof listingDetailSchema>;

export const laptopSummarySchema = z.object({
  slug: slugIdSchema,
  name: z.string(),
  brand: z.string(),
  brandName: z.string(),
  series: z.string().nullable(),
  pricePkr: pkr,
  available: z.boolean(),
  image: url.nullable(),
  keySpecs: z.array(z.string()),
  webPath: z.string().startsWith("/"),
});
export type LaptopSummary = z.infer<typeof laptopSummarySchema>;

export const laptopDetailSchema = laptopSummarySchema.extend({
  gallery: z.array(url),
  specs: z.array(z.object({ key: z.string(), value: z.string() })),
  colours: z.array(z.string()),
});
export type LaptopDetail = z.infer<typeof laptopDetailSchema>;

export const pcPartSummarySchema = z.object({
  slug: slugIdSchema,
  name: z.string(),
  brand: z.string(),
  category: z.enum(PART_CATEGORIES),
  series: z.string().nullable(),
  pricePkr: pkr,
  available: z.boolean(),
  image: url.nullable(),
  keySpecs: z.array(z.string()),
  webPath: z.string().startsWith("/"),
});
export type PcPartSummary = z.infer<typeof pcPartSummarySchema>;

export const pcPartDetailSchema = pcPartSummarySchema.extend({
  gallery: z.array(url),
  specs: z.array(z.object({ key: z.string(), value: z.string() })),
});
export type PcPartDetail = z.infer<typeof pcPartDetailSchema>;

export function pageSchema<T extends z.ZodType>(item: T) {
  return z.object({
    items: z.array(item),
    page: z.number().int().min(1),
    pageSize: z.number().int().min(1),
    total: z.number().int().min(0),
    hasMore: z.boolean(),
  });
}
export interface Page<T> {
  items: T[];
  page: number;
  pageSize: number;
  total: number;
  hasMore: boolean;
}

export const storePhonesPageSchema = pageSchema(storePhoneSummarySchema);
export const listingsPageSchema = pageSchema(listingSummarySchema);
export const laptopsPageSchema = pageSchema(laptopSummarySchema);
export const pcPartsPageSchema = pageSchema(pcPartSummarySchema);

export const brandSchema = z.object({
  slug: z.string(),
  name: z.string(),
  storeCount: z.number().int().min(0),
  listingCount: z.number().int().min(0),
});
export const brandsResponseSchema = z.object({
  phones: z.array(brandSchema),
  laptops: z.array(z.object({ slug: z.string(), name: z.string(), count: z.number().int() })),
  pcPartCategories: z.array(z.object({ id: z.enum(PART_CATEGORIES), count: z.number().int() })),
});
export type BrandsResponse = z.infer<typeof brandsResponseSchema>;

export const suggestResponseSchema = z.object({
  query: z.string(),
  store: z.array(
    z.object({
      slugId: slugIdSchema,
      name: z.string(),
      pricePkr: pkr,
      image: url.nullable(),
      available: z.boolean(),
      comingSoon: z.boolean(),
    }),
  ),
  listings: z.array(
    z.object({
      slugId: slugIdSchema,
      title: z.string(),
      variantLabel: z.string(),
      pricePkr: pkr,
    }),
  ),
  brands: z.array(z.object({ slug: z.string(), name: z.string() })),
});
export type SuggestResponse = z.infer<typeof suggestResponseSchema>;

export const apiErrorSchema = z.object({
  error: z.enum(["invalid_query", "not_found", "invalid_id"]),
  issues: z.array(z.object({ path: z.string(), code: z.string() })).optional(),
});
export type ApiError = z.infer<typeof apiErrorSchema>;
