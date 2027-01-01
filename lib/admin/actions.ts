"use server";

import { revalidatePath, updateTag } from "next/cache";
import { getAdminViewer } from "@/lib/data/admin";
import { PUBLIC_LISTINGS_TAG } from "@/lib/data/public-listings";
import { notifySavedSearchMatches } from "@/lib/saved-searches/notify";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import {
  memberSuspensionSchema,
  reportDecisionSchema,
  reviewListingSchema,
  settingsSchema,
} from "@/lib/validation/admin";

/**
 * Admin console mutations. Each one: validates with zod, re-checks the caller's staff role in the
 * database (getAdminViewer → is_moderator / is_admin), then calls an audited database function or
 * an audited table (app_settings has the audit_admin_change trigger). Every change lands in
 * audit_log with the caller as actor, in the same transaction.
 */

export type AdminActionError = "invalid" | "forbidden" | "not_waiting" | "failed";
export type AdminActionResult = { ok: true; data: null } | { ok: false; error: AdminActionError };

const ok: AdminActionResult = { ok: true, data: null };
const fail = (error: AdminActionError): AdminActionResult => ({ ok: false, error });

async function staff(needAdmin: boolean) {
  const viewer = await getAdminViewer();
  if (viewer.state !== "ok") return null;
  if (needAdmin && !viewer.isAdmin) return null;
  return viewer;
}

function refreshAdmin() {
  revalidatePath("/[locale]/admin", "layout");
}

/** Approve (goes live now, expiry from settings) or reject (reason shown to the seller). */
export async function reviewListingAction(input: unknown): Promise<AdminActionResult> {
  const parsed = reviewListingSchema.safeParse(input);
  if (!parsed.success) return fail("invalid");
  try {
    const viewer = await staff(false);
    if (!viewer) return fail("forbidden");
    const { error } = await viewer.client.rpc("review_listing", {
      p_listing_id: parsed.data.listingId,
      p_decision: parsed.data.decision,
      p_note: parsed.data.note,
    });
    if (error) return fail(error.code === "55000" ? "not_waiting" : "failed");
    updateTag(PUBLIC_LISTINGS_TAG);
    if (parsed.data.decision === "approve" && process.env.SUPABASE_SERVICE_ROLE_KEY) {
      // Saved-search alerts; never blocks or undoes the approval.
      await notifySavedSearchMatches(createAdminSupabaseClient(), {
        id: parsed.data.listingId,
      }).catch(() => 0);
    }
    refreshAdmin();
    return ok;
  } catch {
    return fail("failed");
  }
}

export async function setMemberSuspendedAction(input: unknown): Promise<AdminActionResult> {
  const parsed = memberSuspensionSchema.safeParse(input);
  if (!parsed.success) return fail("invalid");
  try {
    const viewer = await staff(true);
    if (!viewer) return fail("forbidden");
    if (parsed.data.userId === viewer.userId) return fail("forbidden");
    const { error } = await viewer.client.rpc("set_member_suspended", {
      p_user_id: parsed.data.userId,
      p_suspended: parsed.data.suspended,
      p_reason: parsed.data.reason,
    });
    if (error) return fail(error.code === "42501" ? "forbidden" : "failed");
    refreshAdmin();
    return ok;
  } catch {
    return fail("failed");
  }
}

export async function decideReportAction(input: unknown): Promise<AdminActionResult> {
  const parsed = reportDecisionSchema.safeParse(input);
  if (!parsed.success) return fail("invalid");
  try {
    const viewer = await staff(false);
    if (!viewer) return fail("forbidden");
    const { error } = await viewer.client.rpc("moderate_report", {
      p_report_id: parsed.data.reportId,
      p_status: parsed.data.status,
      p_note: parsed.data.note,
    });
    if (error) return fail("failed");
    refreshAdmin();
    return ok;
  } catch {
    return fail("failed");
  }
}

/** Upserts the five marketplace rules (admin_manage policy + audit trigger on app_settings). */
export async function saveSettingsAction(input: unknown): Promise<AdminActionResult> {
  const parsed = settingsSchema.safeParse(input);
  if (!parsed.success) return fail("invalid");
  try {
    const viewer = await staff(true);
    if (!viewer) return fail("forbidden");
    const { data: current, error: readError } = await viewer.client
      .from("app_settings")
      .select("key, value")
      .in("key", Object.keys(parsed.data));
    if (readError) return fail("failed");
    // Only rows that actually change are written, so audit_log has one entry per real change.
    const changed = Object.entries(parsed.data).filter(
      ([key, value]) => current?.find((r) => r.key === key)?.value !== value,
    );
    if (changed.length) {
      const { error } = await viewer.client
        .from("app_settings")
        .upsert(changed.map(([key, value]) => ({ key, value, updated_by: viewer.userId })));
      if (error) return fail("failed");
    }
    updateTag(PUBLIC_LISTINGS_TAG);
    refreshAdmin();
    return ok;
  } catch {
    return fail("failed");
  }
}
