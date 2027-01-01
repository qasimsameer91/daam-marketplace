import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";
import type { Database } from "@/lib/supabase/database.types";

/**
 * Saved listings ("favourites") for a signed-in member, with the member's own Supabase session:
 * RLS (favorites_insert_own / favorites_delete_own / favorites_read_own) keeps every row the
 * member's own. Only real listings (uuid ids) can be saved; samples stay local.
 */

type Client = SupabaseClient<Database>;

export type SavedIdsResult = { signedIn: false } | { signedIn: true; ids: string[] };
export type SetSavedResult =
  | { ok: true; saved: boolean }
  | { ok: false; error: "not_signed_in" | "invalid" | "failed" };

export const setSavedSchema = z.object({ listingId: z.uuid(), saved: z.boolean() });

export async function savedIdsCore(client: Client): Promise<SavedIdsResult> {
  const { data: auth } = await client.auth.getUser();
  const userId = auth?.user?.id;
  if (!userId) return { signedIn: false };
  const { data, error } = await client
    .from("favorites")
    .select("listing_id")
    .eq("user_id", userId)
    .limit(500);
  if (error) return { signedIn: true, ids: [] };
  return {
    signedIn: true,
    ids: (data ?? []).map((r) => r.listing_id).filter((id): id is string => Boolean(id)),
  };
}

export async function setSavedCore(client: Client, input: unknown): Promise<SetSavedResult> {
  const parsed = setSavedSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "invalid" };
  const { data: auth } = await client.auth.getUser();
  const userId = auth?.user?.id;
  if (!userId) return { ok: false, error: "not_signed_in" };
  const { listingId, saved } = parsed.data;
  if (saved) {
    const { error } = await client
      .from("favorites")
      .insert({ user_id: userId, listing_id: listingId });
    // Already saved (primary key user_id + listing_id) is fine.
    if (error && error.code !== "23505") return { ok: false, error: "failed" };
  } else {
    const { error } = await client
      .from("favorites")
      .delete()
      .eq("user_id", userId)
      .eq("listing_id", listingId);
    if (error) return { ok: false, error: "failed" };
  }
  return { ok: true, saved };
}
