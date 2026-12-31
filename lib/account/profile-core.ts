import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { MEMBER_CITY_KEY, MEMBER_NAME_KEY } from "@/lib/auth/profile-onboarding";
import type { Database } from "@/lib/supabase/database.types";
import {
  memberProfileSchema,
  profileErrorCode,
  type MemberProfileErrorCode,
  type MemberProfileValues,
} from "@/lib/validation/member-profile";

export type SaveProfileResult =
  { ok: true; data: { locale: "en" | "ur" } } | { ok: false; error: MemberProfileErrorCode };

const fail = (error: MemberProfileErrorCode): SaveProfileResult => ({ ok: false, error });

/**
 * Saves the signed-in member's own profile (Settings, real mode). Validated with zod; the update
 * only touches columns members may change (column grant + `profiles_update_own`, own row only).
 * The onboarding copy in `user_metadata` (name + city) is kept in step; failing that is harmless,
 * because the profile columns win (`memberDetails`).
 */
export async function saveMemberProfileCore(
  client: SupabaseClient<Database>,
  input: unknown,
): Promise<SaveProfileResult> {
  const parsed = memberProfileSchema.safeParse(input);
  if (!parsed.success) return fail(profileErrorCode(parsed.error));
  const values: MemberProfileValues = parsed.data;

  const { data: auth, error: authError } = await client.auth.getUser();
  const user = auth?.user;
  if (authError || !user) return fail("no_session");

  const { data: city, error: cityError } = await client
    .from("cities")
    .select("id")
    .eq("id", values.cityId)
    .maybeSingle();
  if (cityError) return fail("failed");
  if (!city) return fail("invalid_city");

  const { data: existing, error: readError } = await client
    .from("profiles")
    .select("id")
    .eq("id", user.id)
    .maybeSingle();
  if (readError || !existing) return fail("failed");

  const { error } = await client
    .from("profiles")
    .update({
      display_name: values.displayName,
      username: values.username,
      city_id: values.cityId,
      bio: values.bio,
      locale: values.locale,
    })
    .eq("id", user.id);
  if (error) {
    if (error.code === "23505") return fail("username_taken");
    if (error.code === "23503") return fail("invalid_city");
    return fail("failed");
  }

  try {
    await client.auth.updateUser({
      data: { [MEMBER_NAME_KEY]: values.displayName, [MEMBER_CITY_KEY]: values.cityId },
    });
  } catch {
    // The profile row is the source of truth; metadata is only the pre-profile fallback.
  }
  return { ok: true, data: { locale: values.locale } };
}
