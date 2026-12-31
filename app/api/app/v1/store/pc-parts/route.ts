import type { NextRequest } from "next/server";
import { listPcParts } from "@/lib/app-api/catalog";
import { appJson, appOptions, parseQuery } from "@/lib/app-api/http";
import { pcPartsPageSchema, sectionQuerySchema } from "@/lib/validation/app-api";

/** `GET /api/app/v1/store/pc-parts?category=&brand=&minPrice=&maxPrice=&q=&sort=&page=&pageSize=` */
export async function GET(request: NextRequest) {
  const query = parseQuery(sectionQuerySchema, request);
  if (!query.ok) return query.response;
  return appJson(pcPartsPageSchema, listPcParts(query.data));
}

export const OPTIONS = appOptions;
