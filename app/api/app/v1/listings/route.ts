import type { NextRequest } from "next/server";
import { listListings } from "@/lib/app-api/catalog";
import { APP_LISTING_CACHE_CONTROL, appJson, appOptions, parseQuery } from "@/lib/app-api/http";
import { listingsPageSchema, listingsQuerySchema } from "@/lib/validation/app-api";

/**
 * `GET /api/app/v1/listings?brand=&condition=&pta=&city=&minPrice=&maxPrice=&q=&sort=&page=&pageSize=`
 * Public listing fields only: never seller phone numbers or contact data, never a full IMEI.
 */
export async function GET(request: NextRequest) {
  const query = parseQuery(listingsQuerySchema, request);
  if (!query.ok) return query.response;
  return appJson(
    listingsPageSchema,
    listListings(query.data, new Date()),
    APP_LISTING_CACHE_CONTROL,
  );
}

export const OPTIONS = appOptions;
