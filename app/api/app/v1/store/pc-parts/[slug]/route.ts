import type { NextRequest } from "next/server";
import { pcPartDetail } from "@/lib/app-api/catalog";
import { appError, appJson, appOptions } from "@/lib/app-api/http";
import { pcPartDetailSchema, slugIdSchema } from "@/lib/validation/app-api";

/** `GET /api/app/v1/store/pc-parts/<slug>` */
export async function GET(_request: NextRequest, ctx: { params: Promise<{ slug: string }> }) {
  const { slug } = await ctx.params;
  if (!slugIdSchema.safeParse(slug).success) return appError(400, { error: "invalid_id" });
  const part = pcPartDetail(slug);
  if (!part) return appError(404, { error: "not_found" });
  return appJson(pcPartDetailSchema, part);
}

export const OPTIONS = appOptions;
