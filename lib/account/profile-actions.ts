"use server";

import { getAuthMode } from "@/lib/auth/auth-mode";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { MemberProfileInput } from "@/lib/validation/member-profile";
import { saveMemberProfileCore, type SaveProfileResult } from "./profile-core";

/** Settings → Save (real mode only). The session is re-read on the server. */
export async function saveMyProfile(input: MemberProfileInput): Promise<SaveProfileResult> {
  if (getAuthMode() !== "real") return { ok: false, error: "no_session" };
  try {
    return await saveMemberProfileCore(await createServerSupabaseClient(), input);
  } catch {
    return { ok: false, error: "failed" };
  }
}

export type MarkReadResult = { ok: true; data: null } | { ok: false; error: "failed" };

/** Notifications → Mark all as read (own unread rows; column grant read_at + RLS). */
export async function markMyNotificationsRead(): Promise<MarkReadResult> {
  if (getAuthMode() !== "real") return { ok: false, error: "failed" };
  try {
    const client = await createServerSupabaseClient();
    const {
      data: { user },
      error: authError,
    } = await client.auth.getUser();
    if (authError || !user) return { ok: false, error: "failed" };
    const { error } = await client
      .from("notifications")
      .update({ read_at: new Date().toISOString() })
      .eq("user_id", user.id)
      .is("read_at", null);
    return error ? { ok: false, error: "failed" } : { ok: true, data: null };
  } catch {
    return { ok: false, error: "failed" };
  }
}
