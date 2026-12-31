"use server";

import { isRealAuth } from "@/lib/auth/auth-mode";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { reportListingSchema } from "@/lib/validation/report";

export type ReportListingResult =
  { ok: true; data: null } | { ok: false; error: "invalid" | "signed_out" | "disabled" | "failed" };

/**
 * A signed-in member reports a real listing. The row is written with the member's own session, so
 * RLS (`reports_insert_own`) checks the reporter and that the listing exists; moderators see it in
 * /admin/reports. Nothing is returned except ok / an error code.
 */
export async function reportListing(input: unknown): Promise<ReportListingResult> {
  if (!isRealAuth()) return { ok: false, error: "disabled" };
  const parsed = reportListingSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "invalid" };
  try {
    const client = await createServerSupabaseClient();
    const {
      data: { user },
      error: userError,
    } = await client.auth.getUser();
    if (userError || !user) return { ok: false, error: "signed_out" };
    const { error } = await client.from("reports").insert({
      reporter_id: user.id,
      target_type: "listing",
      listing_id: parsed.data.listingId,
      reason: parsed.data.reason,
      details: parsed.data.details || null,
    });
    return error ? { ok: false, error: "failed" } : { ok: true, data: null };
  } catch {
    return { ok: false, error: "failed" };
  }
}
