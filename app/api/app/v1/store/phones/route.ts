import type { NextRequest } from "next/server";
import { listStorePhones } from "@/lib/app-api/catalog";
import { appJson, appOptions, parseQuery } from "@/lib/app-api/http";
import { storePhonesPageSchema, storePhonesQuerySchema } from "@/lib/validation/app-api";

/** `GET /api/app/v1/store/phones?brand=&condition=&minPrice=&maxPrice=&q=&sort=&inStock=&page=&pageSize=` */
export async function GET(request: NextRequest) {
  const query = parseQuery(storePhonesQuerySchema, request);
  if (!query.ok) return query.response;
  return appJson(storePhonesPageSchema, listStorePhones(query.data));
}

export const OPTIONS = appOptions;
