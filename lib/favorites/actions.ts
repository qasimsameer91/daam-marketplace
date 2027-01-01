"use server";

import { revalidatePath } from "next/cache";
import { isRealAuthMode } from "@/lib/auth/auth-mode";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { savedIdsCore, setSavedCore, type SavedIdsResult, type SetSavedResult } from "./core";

/** Which real listings the signed-in member has saved (empty when signed out or in demo). */
export async function mySavedListingIds(): Promise<SavedIdsResult> {
  if (!isRealAuthMode()) return { signedIn: false };
  try {
    return await savedIdsCore(await createServerSupabaseClient());
  } catch {
    return { signedIn: false };
  }
}

/** Save or unsave one real listing for the signed-in member. */
export async function setListingSaved(input: unknown): Promise<SetSavedResult> {
  if (!isRealAuthMode()) return { ok: false, error: "not_signed_in" };
  try {
    const result = await setSavedCore(await createServerSupabaseClient(), input);
    if (result.ok) revalidatePath("/[locale]/dashboard/favorites", "page");
    return result;
  } catch {
    return { ok: false, error: "failed" };
  }
}
