"use server";

import { revalidatePath } from "next/cache";
import { isRealAuthMode } from "@/lib/auth/auth-mode";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import {
  deleteSavedSearchCore,
  saveSearchCore,
  setSavedSearchNotifyCore,
  type SavedSearchResult,
} from "./core";

async function run<T>(fn: (c: Awaited<ReturnType<typeof createServerSupabaseClient>>) => Promise<SavedSearchResult<T>>) {
  if (!isRealAuthMode()) return { ok: false, error: "not_signed_in" } as const;
  try {
    const result = await fn(await createServerSupabaseClient());
    if (result.ok) revalidatePath("/[locale]/dashboard/searches", "page");
    return result;
  } catch {
    return { ok: false, error: "failed" } as const;
  }
}

export async function saveSearch(input: unknown) {
  return run((c) => saveSearchCore(c, input));
}
export async function deleteSavedSearch(input: unknown) {
  return run((c) => deleteSavedSearchCore(c, input));
}
export async function setSavedSearchNotify(input: unknown) {
  return run((c) => setSavedSearchNotifyCore(c, input));
}
