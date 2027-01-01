"use server";

import { revalidatePath, updateTag } from "next/cache";
import { isRealAuthMode } from "@/lib/auth/auth-mode";
import { PUBLIC_LISTINGS_TAG } from "@/lib/data/public-listings";
import type { SellerControlResult } from "./seller-control-rules";
import { sellerControlCore } from "./seller-controls";
import { notifySavedSearchMatches } from "@/lib/saved-searches/notify";
import { loadImeiKeys } from "@/lib/security/imei";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { createListingCore } from "./create-listing";
import type { CreateListingResult, UploadPhotoResult } from "./create-listing-result";
import { uploadListingPhotoCore } from "./upload-photo";

function supabaseReady() {
  return Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
}

/** Step 1 of publishing: upload one re-encoded photo (call once per photo, in order). */
export async function uploadListingPhoto(form: FormData): Promise<UploadPhotoResult> {
  if (!isRealAuthMode()) return { ok: false, error: "disabled" };
  if (!supabaseReady()) return { ok: false, error: "not_configured" };
  try {
    return await uploadListingPhotoCore({ user: await createServerSupabaseClient() }, form);
  } catch {
    return { ok: false, error: "save_failed" };
  }
}

/** Step 2 of publishing: validate, save the listing and send it for review. */
export async function createListing(input: unknown): Promise<CreateListingResult> {
  if (!isRealAuthMode()) return { ok: false, error: "disabled" };
  const imeiKeys = loadImeiKeys();
  if (!supabaseReady() || !process.env.SUPABASE_SERVICE_ROLE_KEY || !imeiKeys) {
    return { ok: false, error: "not_configured" };
  }
  try {
    const admin = createAdminSupabaseClient();
    const result = await createListingCore(
      { user: await createServerSupabaseClient(), admin, imeiKeys },
      input,
    );
    if (result.ok && result.data.status === "active") {
      // Live straight away (pre-moderation off): saved-search alerts, never blocking.
      await notifySavedSearchMatches(admin, { shortId: result.data.shortId }).catch(() => 0);
    }
    return result;
  } catch {
    return { ok: false, error: "save_failed" };
  }
}

/** A seller's own listing: mark sold, change price, renew or delete (see seller-controls.ts). */
export async function sellerControl(input: unknown): Promise<SellerControlResult> {
  if (!isRealAuthMode() || !supabaseReady() || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return { ok: false, error: "save_failed" };
  }
  try {
    const result = await sellerControlCore(
      { user: await createServerSupabaseClient(), admin: createAdminSupabaseClient() },
      input,
    );
    if (result.ok) {
      updateTag(PUBLIC_LISTINGS_TAG);
      revalidatePath("/[locale]/dashboard/listings", "page");
    }
    return result;
  } catch {
    return { ok: false, error: "save_failed" };
  }
}
