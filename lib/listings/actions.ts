"use server";

import { isRealAuthMode } from "@/lib/auth/auth-mode";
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
    return await createListingCore(
      {
        user: await createServerSupabaseClient(),
        admin: createAdminSupabaseClient(),
        imeiKeys,
      },
      input,
    );
  } catch {
    return { ok: false, error: "save_failed" };
  }
}
