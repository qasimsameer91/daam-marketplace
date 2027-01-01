import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";
import type { Database, Json } from "@/lib/supabase/database.types";
import {
  isEmptyQuery,
  MAX_SAVED_SEARCHES,
  queryKey,
  savedQuerySchema,
  type SavedQuery,
} from "./rules";

/**
 * A member's saved searches, with the member's own session: RLS (saved_searches_*_own) keeps
 * every row theirs. `notify` on = tell me when a new phone matches (see notify.ts).
 */

type Client = SupabaseClient<Database>;

export type SavedSearch = { id: string; query: SavedQuery; notify: boolean; createdAt: string | null };
export type SavedSearchError = "not_signed_in" | "invalid" | "empty" | "limit" | "failed";
export type SavedSearchResult<T> = { ok: true; data: T } | { ok: false; error: SavedSearchError };

const idSchema = z.object({ id: z.uuid() });
const notifySchema = z.object({ id: z.uuid(), notify: z.boolean() });

async function uid(client: Client) {
  const { data } = await client.auth.getUser();
  return data?.user?.id ?? null;
}

function parseRow(row: { id: string; query: Json; notify: boolean | null; created_at: string | null }) {
  const q = savedQuerySchema.safeParse(row.query);
  return {
    id: row.id,
    query: q.success ? q.data : {},
    notify: row.notify !== false,
    createdAt: row.created_at,
  } satisfies SavedSearch;
}

export async function listSavedSearchesCore(
  client: Client,
): Promise<SavedSearchResult<SavedSearch[]>> {
  const userId = await uid(client);
  if (!userId) return { ok: false, error: "not_signed_in" };
  const { data, error } = await client
    .from("saved_searches")
    .select("id, query, notify, created_at")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(MAX_SAVED_SEARCHES);
  if (error) return { ok: false, error: "failed" };
  return { ok: true, data: (data ?? []).map(parseRow) };
}

export async function saveSearchCore(
  client: Client,
  input: unknown,
): Promise<SavedSearchResult<{ id: string; existed: boolean }>> {
  const parsed = savedQuerySchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "invalid" };
  if (isEmptyQuery(parsed.data)) return { ok: false, error: "empty" };
  const userId = await uid(client);
  if (!userId) return { ok: false, error: "not_signed_in" };
  const { data: existing, error: readError } = await client
    .from("saved_searches")
    .select("id, query, notify, created_at")
    .eq("user_id", userId)
    .limit(MAX_SAVED_SEARCHES + 1);
  if (readError) return { ok: false, error: "failed" };
  const key = queryKey(parsed.data);
  const same = (existing ?? []).map(parseRow).find((s) => queryKey(s.query) === key);
  if (same) return { ok: true, data: { id: same.id, existed: true } };
  if ((existing ?? []).length >= MAX_SAVED_SEARCHES) return { ok: false, error: "limit" };
  const { data, error } = await client
    .from("saved_searches")
    .insert({ user_id: userId, query: parsed.data as { [key: string]: Json }, notify: true })
    .select("id")
    .single();
  if (error || !data) return { ok: false, error: "failed" };
  return { ok: true, data: { id: data.id, existed: false } };
}

export async function deleteSavedSearchCore(
  client: Client,
  input: unknown,
): Promise<SavedSearchResult<null>> {
  const parsed = idSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "invalid" };
  const userId = await uid(client);
  if (!userId) return { ok: false, error: "not_signed_in" };
  const { error } = await client
    .from("saved_searches")
    .delete()
    .eq("id", parsed.data.id)
    .eq("user_id", userId);
  return error ? { ok: false, error: "failed" } : { ok: true, data: null };
}

export async function setSavedSearchNotifyCore(
  client: Client,
  input: unknown,
): Promise<SavedSearchResult<null>> {
  const parsed = notifySchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "invalid" };
  const userId = await uid(client);
  if (!userId) return { ok: false, error: "not_signed_in" };
  const { error } = await client
    .from("saved_searches")
    .update({ notify: parsed.data.notify })
    .eq("id", parsed.data.id)
    .eq("user_id", userId);
  return error ? { ok: false, error: "failed" } : { ok: true, data: null };
}
