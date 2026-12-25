import "server-only";
import {
  MAX_VIEW_DAYS,
  buildSeries,
  dayKeys,
  listingViewId,
  mostViewed,
  rankByViews,
  sampleSeries,
  shopTips,
  sumSeries,
  totalViews,
  viewTrend,
  type ShopTip,
  type Trend,
  type ViewRow,
} from "@/lib/domain/listing-views";
import {
  PREVIEW_SELLER_ID,
  previewOwnedListings,
  type PreviewOwnedStatus,
} from "@/lib/mock/account";
import { listings, mockNow, type MockListing } from "@/lib/mock/marketplace";

export interface ShopListingStats {
  id: string;
  title: string;
  variant: string;
  href: string;
  status: PreviewOwnedStatus;
  /** 30 daily counts, oldest first. */
  daily: number[];
  views7: number;
  views30: number;
  /** Views in the window used for ranking (30 days). */
  views: number;
  trend: Trend;
}

export interface ShopStats {
  /** "sample": illustrative numbers for the layout; "live": counted views from the counter. */
  source: "sample" | "live";
  /** ISO day keys for `daily`, oldest first. */
  days: string[];
  overall: { daily: number[]; views7: number; views30: number; trend: Trend };
  /** Most viewed first. */
  listings: ShopListingStats[];
  top: ShopListingStats | null;
  tips: ShopTip[];
}

/**
 * Listings owned by `sellerId`. Preview: only the fake-login account owns listings (the same set
 * "My listings" shows). Production: `select ... from listings where seller_id = $1` under RLS.
 * Drafts were never public, so they have no views and are left out.
 */
function ownedListings(sellerId: string): { listing: MockListing; status: PreviewOwnedStatus }[] {
  if (sellerId !== PREVIEW_SELLER_ID) return [];
  const byId = new Map(listings.map((l) => [l.id, l]));
  return previewOwnedListings.flatMap(({ id, status }) => {
    const listing = byId.get(id);
    return listing && status !== "drafts" ? [{ listing, status }] : [];
  });
}

/**
 * Daily view rows for these counter ids, or null when no per-listing read is available.
 *
 * The `daam-stats` worker today only exposes `/trending` (summed totals across every id, top 50
 * at most, no per-day rows), and it is public. A seller dashboard needs a server-to-server read,
 * e.g. `GET /listing-views?ids=listing-a,listing-b&days=30` with a secret header, returning
 * `{ day, pid, n }` rows for exactly those ids. Until that exists this returns null and the page
 * shows the sample layout.
 */
async function readListingViewRows(
  pids: readonly string[],
  days: number,
): Promise<ViewRow[] | null> {
  void pids;
  void days;
  return null;
}

/** Views for one seller's own listings. `sellerId` must come from the server-side session. */
export async function getSellerShopStats(sellerId: string): Promise<ShopStats> {
  const owned = ownedListings(sellerId);
  const end = mockNow;
  const days = dayKeys(end, MAX_VIEW_DAYS);
  const pids = owned.map(({ listing }) => listingViewId(listing.shortId));
  const rows = owned.length > 0 ? await readListingViewRows(pids, MAX_VIEW_DAYS) : null;
  const live = rows !== null;
  const series = live ? buildSeries(rows, pids, end, MAX_VIEW_DAYS) : null;

  const items: ShopListingStats[] = owned.map(({ listing, status }, i) => {
    const pid = pids[i]!;
    const daily =
      series?.get(pid) ??
      // Illustrative only; the page labels these "Sample data". Pending listings aren't public yet.
      (status === "pending"
        ? days.map(() => 0)
        : sampleSeries(pid, MAX_VIEW_DAYS, status === "active" ? 1.4 : 0.6));
    const views30 = totalViews(daily);
    return {
      id: listing.id,
      title: listing.modelName,
      variant: listing.variantLabel,
      href: listing.href,
      status,
      daily,
      views7: totalViews(daily, 7),
      views30,
      views: views30,
      trend: viewTrend(daily),
    };
  });

  const ranked = rankByViews(items);
  const overallDaily = sumSeries(items.map((l) => l.daily));
  const top = mostViewed(ranked);
  return {
    source: live ? "live" : "sample",
    days,
    overall: {
      daily: overallDaily.length ? overallDaily : days.map(() => 0),
      views7: totalViews(overallDaily, 7),
      views30: totalViews(overallDaily),
      trend: viewTrend(overallDaily),
    },
    listings: ranked,
    top,
    tips: shopTips(
      owned.map(({ listing }) => ({
        imageCount: listing.detail.imageCount,
        pricePkr: listing.pricePkr,
        daamRange: listing.detail.daamRange,
        brand: listing.brand,
        batteryHealth: listing.batteryHealth,
        condition: listing.condition,
      })),
    ),
  };
}
