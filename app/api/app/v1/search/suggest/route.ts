import type { NextRequest } from "next/server";
import { suggest } from "@/lib/app-api/catalog";
import { appJson, appOptions, parseQuery } from "@/lib/app-api/http";
import { suggestQuerySchema, suggestResponseSchema } from "@/lib/validation/app-api";

/** `GET /api/app/v1/search/suggest?q=iphone`: store phones, marketplace listings and brands. */
export async function GET(request: NextRequest) {
  const query = parseQuery(suggestQuerySchema, request);
  if (!query.ok) return query.response;
  return appJson(suggestResponseSchema, suggest(query.data.q));
}

export const OPTIONS = appOptions;
