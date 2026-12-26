import "server-only";
import type { User } from "@supabase/supabase-js";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import type { createServerSupabaseClient } from "@/lib/supabase/server";
import { authPhoneToE164, readMemberMetadata } from "./profile-onboarding";

type ServerClient = Awaited<ReturnType<typeof createServerSupabaseClient>>;

export type EnsureProfileResult = "exists" | "created" | "no_phone" | "unavailable" | "failed";

/**
 * Makes sure a member with a verified Pakistani mobile has a `profiles` row (needed to post).
 *
 * Normally the database trigger (migrations 20261226120000 + 20261226130000) creates it the
 * moment Supabase confirms the phone, copying the name + city the member saved in
 * `user_metadata`. If the trigger isn't there yet, the row is created here with the service-role
 * key, from the Auth server's own record of the confirmed phone — never from anything the browser
 * sent. Members can't insert profiles themselves (no grant).
 */
export async function ensureMemberProfile(
  client: ServerClient,
  user: Pick<User, "id" | "phone" | "phone_confirmed_at" | "user_metadata">,
): Promise<EnsureProfileResult> {
  const { data: existing, error } = await client
    .from("profiles")
    .select("id")
    .eq("id", user.id)
    .maybeSingle();
  if (error) return "failed";
  if (existing) return "exists";

  const phone = authPhoneToE164(user.phone);
  if (!phone || !user.phone_confirmed_at) return "no_phone";
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) return "unavailable";

  const { name, cityId } = readMemberMetadata(user.user_metadata);
  const admin = createAdminSupabaseClient();
  let city: number | null = null;
  if (cityId) {
    const { data: row } = await admin.from("cities").select("id").eq("id", cityId).maybeSingle();
    city = row ? cityId : null;
  }
  const { error: insertError } = await admin.from("profiles").insert({
    id: user.id,
    display_name: name,
    city_id: city,
    phone_e164: phone,
    phone_verified_at: user.phone_confirmed_at,
  });
  if (!insertError) return "created";
  // 23505: the trigger made it in the meantime — or the number is on another member's profile.
  if (insertError.code === "23505") {
    const { data: again } = await client
      .from("profiles")
      .select("id")
      .eq("id", user.id)
      .maybeSingle();
    if (again) return "exists";
  }
  return "failed";
}
