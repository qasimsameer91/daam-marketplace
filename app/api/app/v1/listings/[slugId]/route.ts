import type { NextRequest } from "next/server";
import { listingDetail } from "@/lib/app-api/catalog";
import { APP_LISTING_CACHE_CONTROL, appError, appJson, appOptions } from "@/lib/app-api/http";
import { listingDetailSchema, slugIdSchema } from "@/lib/validation/app-api";

/** `GET /api/app/v1/listings/<slug>-<shortId>`: public fields only (imei_last4 at most). */
export async function GET(_request: NextRequest, ctx: { params: Promise<{ slugId: string }> }) {
  const { slugId } = await ctx.params;
  if (!slugIdSchema.safeParse(slugId).success) return appError(400, { error: "invalid_id" });
  const listing = listingDetail(slugId, new Date());
  if (!listing) return appError(404, { error: "not_found" });
  return appJson(listingDetailSchema, listing, APP_LISTING_CACHE_CONTROL);
}

export const OPTIONS = appOptions;
