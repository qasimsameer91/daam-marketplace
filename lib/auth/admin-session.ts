import "server-only";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { emailMayClaim, getClaimState, isDaamAdmin, type ClaimState } from "./admin-claim";
import { resolveStaffAccess, supabaseConfigured } from "./admin-gate";

/** What the admin sign-in page shows. Emails are only ever the visitor's own. */
export type AdminLoginView =
  | { kind: "not_configured" }
  | { kind: "signed_out"; claim: ClaimState; serviceReady: boolean }
  | { kind: "staff"; email: string }
  | { kind: "can_claim"; email: string }
  | {
      kind: "not_admin";
      email: string;
      reason: "claimed" | "unknown" | "not_allowed" | "no_service";
    };

export function serviceRoleConfigured(): boolean {
  return supabaseConfigured() && Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY);
}

/** Admin claim state, read with the service-role key. `unknown` when it can't be read. */
export async function readClaimState(): Promise<ClaimState> {
  if (!serviceRoleConfigured()) return "unknown";
  try {
    return await getClaimState(createAdminSupabaseClient());
  } catch {
    return "unknown";
  }
}

export function allowedClaimEmail(): string | undefined {
  return process.env.ADMIN_CLAIM_EMAIL || undefined;
}

export async function getAdminLoginView(): Promise<AdminLoginView> {
  if (!supabaseConfigured()) return { kind: "not_configured" };
  const serviceReady = serviceRoleConfigured();
  try {
    const client = await createServerSupabaseClient();
    const {
      data: { user },
      error,
    } = await client.auth.getUser();
    if (error || !user) {
      return { kind: "signed_out", claim: await readClaimState(), serviceReady };
    }
    const email = user.email ?? "";
    if (isDaamAdmin(user) || (await resolveStaffAccess(client)) === "staff") {
      return { kind: "staff", email };
    }
    if (!serviceReady) return { kind: "not_admin", email, reason: "no_service" };
    const claim = await readClaimState();
    if (claim !== "unclaimed") {
      return { kind: "not_admin", email, reason: claim === "claimed" ? "claimed" : "unknown" };
    }
    if (!emailMayClaim(user.email, allowedClaimEmail())) {
      return { kind: "not_admin", email, reason: "not_allowed" };
    }
    return { kind: "can_claim", email };
  } catch {
    return { kind: "signed_out", claim: "unknown", serviceReady };
  }
}
