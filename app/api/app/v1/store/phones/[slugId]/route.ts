import type { NextRequest } from "next/server";
import { storePhoneDetail } from "@/lib/app-api/catalog";
import { appError, appJson, appOptions } from "@/lib/app-api/http";
import { slugIdSchema, storePhoneDetailSchema } from "@/lib/validation/app-api";

/** `GET /api/app/v1/store/phones/<slug>-<shortId>`: one Daam Store phone with its full gallery. */
export async function GET(_request: NextRequest, ctx: { params: Promise<{ slugId: string }> }) {
  const { slugId } = await ctx.params;
  if (!slugIdSchema.safeParse(slugId).success) return appError(400, { error: "invalid_id" });
  const phone = storePhoneDetail(slugId);
  if (!phone) return appError(404, { error: "not_found" });
  return appJson(storePhoneDetailSchema, phone);
}

export const OPTIONS = appOptions;
