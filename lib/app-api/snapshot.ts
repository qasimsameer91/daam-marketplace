import "server-only";
/**
 * Offline snapshot of the app API for the Daam mobile app's development fallback
 * (`daam-app/assets/fixtures/app-api-snapshot.json`). Every item is produced by the same
 * functions the routes use and parsed with the same schemas, so the fixture has exactly the
 * public API shape. It is a small, representative subset to keep the app bundle light.
 *
 * Regenerate with `node scripts/app-api-snapshot.mjs <out.json>`.
 */
import { z } from "zod";
import {
  laptopDetail,
  listLaptops,
  listListings,
  listPcParts,
  listingDetail,
  pcPartDetail,
  storePhoneDetail,
  storePhoneIndex,
} from "@/lib/app-api/catalog";
import {
  PART_CATEGORIES,
  laptopDetailSchema,
  laptopSummarySchema,
  listingDetailSchema,
  listingSummarySchema,
  pcPartDetailSchema,
  pcPartSummarySchema,
  storePhoneDetailSchema,
  storePhoneSummarySchema,
  type StorePhoneSummary,
} from "@/lib/validation/app-api";

export const SNAPSHOT_VERSION = 1;

export const snapshotSchema = z.object({
  version: z.literal(SNAPSHOT_VERSION),
  generatedAt: z.string(),
  storePhones: z.array(storePhoneSummarySchema),
  storePhoneDetails: z.record(z.string(), storePhoneDetailSchema),
  listings: z.array(listingSummarySchema),
  listingDetails: z.record(z.string(), listingDetailSchema),
  laptops: z.array(laptopSummarySchema),
  laptopDetails: z.record(z.string(), laptopDetailSchema),
  pcParts: z.array(pcPartSummarySchema),
  pcPartDetails: z.record(z.string(), pcPartDetailSchema),
});
export type AppSnapshot = z.infer<typeof snapshotSchema>;

export interface SnapshotLimits {
  /** Store phones in stock with a photo, at most this many per brand. */
  phonesPerBrand: number;
  /** Plus this many "coming soon" phones. */
  comingSoon: number;
  listings: number;
  laptops: number;
  partsPerCategory: number;
}

export const DEFAULT_SNAPSHOT_LIMITS: SnapshotLimits = {
  phonesPerBrand: 8,
  comingSoon: 8,
  listings: 60,
  laptops: 24,
  partsPerCategory: 5,
};

function pickStorePhones(limits: SnapshotLimits): StorePhoneSummary[] {
  const perBrand = new Map<string, number>();
  const picked: StorePhoneSummary[] = [];
  let soon = 0;
  for (const p of storePhoneIndex()) {
    if (!p.image) continue;
    if (p.comingSoon) {
      if (soon < limits.comingSoon) {
        picked.push(p);
        soon++;
      }
      continue;
    }
    if (!p.available) continue;
    const n = perBrand.get(p.brand) ?? 0;
    if (n >= limits.phonesPerBrand) continue;
    perBrand.set(p.brand, n + 1);
    picked.push(p);
  }
  return picked;
}

export function buildSnapshot(
  now: Date,
  limits: SnapshotLimits = DEFAULT_SNAPSHOT_LIMITS,
): AppSnapshot {
  const storePhones = pickStorePhones(limits);
  const listings = listListings({ page: 1, pageSize: limits.listings, sort: "new" }, now).items;
  const laptops = listLaptops({ page: 1, pageSize: limits.laptops }).items;
  const pcParts = PART_CATEGORIES.flatMap(
    (category) => listPcParts({ category, page: 1, pageSize: limits.partsPerCategory }).items,
  );

  const record = <T>(entries: [string, T | null][]) =>
    Object.fromEntries(entries.filter((e): e is [string, T] => e[1] !== null));

  return snapshotSchema.parse({
    version: SNAPSHOT_VERSION,
    generatedAt: now.toISOString(),
    storePhones,
    storePhoneDetails: record(storePhones.map((p) => [p.slugId, storePhoneDetail(p.slugId)])),
    listings,
    listingDetails: record(listings.map((l) => [l.slugId, listingDetail(l.slugId, now)])),
    laptops,
    laptopDetails: record(laptops.map((l) => [l.slug, laptopDetail(l.slug)])),
    pcParts,
    pcPartDetails: record(pcParts.map((p) => [p.slug, pcPartDetail(p.slug)])),
  });
}
