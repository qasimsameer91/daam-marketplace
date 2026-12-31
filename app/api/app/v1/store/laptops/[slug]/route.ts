import type { NextRequest } from "next/server";
import { laptopDetail } from "@/lib/app-api/catalog";
import { appError, appJson, appOptions } from "@/lib/app-api/http";
import { laptopDetailSchema, slugIdSchema } from "@/lib/validation/app-api";

/** `GET /api/app/v1/store/laptops/<slug>` */
export async function GET(_request: NextRequest, ctx: { params: Promise<{ slug: string }> }) {
  const { slug } = await ctx.params;
  if (!slugIdSchema.safeParse(slug).success) return appError(400, { error: "invalid_id" });
  const laptop = laptopDetail(slug);
  if (!laptop) return appError(404, { error: "not_found" });
  return appJson(laptopDetailSchema, laptop);
}

export const OPTIONS = appOptions;
