import { brandsOverview } from "@/lib/app-api/catalog";
import { appJson, appOptions } from "@/lib/app-api/http";
import { brandsResponseSchema } from "@/lib/validation/app-api";

/** `GET /api/app/v1/brands`: phone brands (store + marketplace counts), laptop brands, PC part categories. */
export async function GET() {
  return appJson(brandsResponseSchema, brandsOverview());
}

export const OPTIONS = appOptions;
