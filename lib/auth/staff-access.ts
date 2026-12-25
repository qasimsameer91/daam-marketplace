import "server-only";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { resolveStaffAccess, supabaseConfigured, type StaffAccess } from "./admin-gate";

/** Server Component / action check for the admin console. See `admin-gate.ts` for the rules. */
export async function getStaffAccess(): Promise<StaffAccess> {
  if (!supabaseConfigured()) return "signed_out";
  try {
    return await resolveStaffAccess(await createServerSupabaseClient());
  } catch {
    return "signed_out";
  }
}
