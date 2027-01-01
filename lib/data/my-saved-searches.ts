import "server-only";
import { listSavedSearchesCore, type SavedSearch } from "@/lib/saved-searches/core";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export type MySavedSearchesResult =
  | { kind: "signed_out" }
  | { kind: "error" }
  | { kind: "ok"; searches: SavedSearch[] };

export async function getMySavedSearches(): Promise<MySavedSearchesResult> {
  try {
    const result = await listSavedSearchesCore(await createServerSupabaseClient());
    if (result.ok) return { kind: "ok", searches: result.data };
    return result.error === "not_signed_in" ? { kind: "signed_out" } : { kind: "error" };
  } catch {
    return { kind: "error" };
  }
}
