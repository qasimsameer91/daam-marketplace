"use server";

import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { onboardingSchema, sendCodeSchema, verifyCodeSchema } from "@/lib/validation/user-auth";
import { getAuthMode } from "./auth-mode";
import { RESEND_SECONDS, retryAfterSeconds } from "./phone-login";
import { authPhoneToE164, needsOnboarding } from "./profile-onboarding";
import { mapUserAuthError, type UserAuthErrorCode } from "./user-auth-errors";

/**
 * Member phone sign-in (real mode only). Every action refuses unless `NEXT_PUBLIC_AUTH_MODE=real`
 * and Supabase is configured, re-validates its input with zod and re-reads the session on the
 * server. Phone numbers and codes are never logged or returned.
 */
export type UserAuthResult<T> =
  { ok: true; data: T } | { ok: false; error: UserAuthErrorCode; retryIn?: number };

const fail = <T>(error: UserAuthErrorCode, retryIn?: number): UserAuthResult<T> =>
  retryIn ? { ok: false, error, retryIn } : { ok: false, error };

export async function sendPhoneCode(input: {
  phone: string;
}): Promise<UserAuthResult<{ resendIn: number }>> {
  if (getAuthMode() !== "real") return fail("disabled");
  const parsed = sendCodeSchema.safeParse(input);
  if (!parsed.success) return fail("invalid_phone");
  try {
    const client = await createServerSupabaseClient();
    const { error } = await client.auth.signInWithOtp({
      phone: parsed.data.phone,
      options: { channel: "sms", shouldCreateUser: true },
    });
    if (error) {
      const code = mapUserAuthError(error, "send");
      return fail(
        code,
        code === "rate_limited" ? (retryAfterSeconds(error.message) ?? RESEND_SECONDS) : undefined,
      );
    }
    return { ok: true, data: { resendIn: RESEND_SECONDS } };
  } catch {
    return fail("unreachable");
  }
}

export async function verifyPhoneCode(input: {
  phone: string;
  code: string;
}): Promise<UserAuthResult<{ needsOnboarding: boolean }>> {
  if (getAuthMode() !== "real") return fail("disabled");
  const parsed = verifyCodeSchema.safeParse(input);
  if (!parsed.success) {
    const phoneBad = parsed.error.issues.some((i) => i.path[0] === "phone");
    return fail(phoneBad ? "invalid_phone" : "invalid_code");
  }
  try {
    const client = await createServerSupabaseClient();
    const { data, error } = await client.auth.verifyOtp({
      phone: parsed.data.phone,
      token: parsed.data.code,
      type: "sms",
    });
    if (error || !data.user) {
      const code = error ? mapUserAuthError(error, "verify") : "failed";
      return fail(
        code,
        code === "rate_limited" ? (retryAfterSeconds(error?.message) ?? RESEND_SECONDS) : undefined,
      );
    }
    const { data: profile } = await client
      .from("profiles")
      .select("display_name, city_id")
      .eq("id", data.user.id)
      .maybeSingle();
    return { ok: true, data: { needsOnboarding: needsOnboarding(profile) } };
  } catch {
    return fail("unreachable");
  }
}

/**
 * Onboarding: display name + city. Updates the member's own profile row (column grant +
 * `profiles_update_own`). If the sign-up trigger hasn't made the row (migration not applied yet),
 * the row is created with the service-role key from the Auth server's own record of the verified
 * phone — never from anything the browser sent.
 */
export async function saveOnboarding(input: {
  displayName: string;
  cityId: number | null;
}): Promise<UserAuthResult<null>> {
  if (getAuthMode() !== "real") return fail("disabled");
  const parsed = onboardingSchema.safeParse(input);
  if (!parsed.success) return fail("invalid_profile");
  const { displayName, cityId } = parsed.data;
  try {
    const client = await createServerSupabaseClient();
    const {
      data: { user },
      error: userError,
    } = await client.auth.getUser();
    if (userError || !user) return fail("no_session");

    const { data: updated, error } = await client
      .from("profiles")
      .update({ display_name: displayName, city_id: cityId })
      .eq("id", user.id)
      .select("id");
    if (error) return fail(error.code === "23503" ? "invalid_profile" : "failed");
    if (updated && updated.length > 0) return { ok: true, data: null };

    // No profile row yet.
    const phone = authPhoneToE164(user.phone);
    if (!phone || !user.phone_confirmed_at || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
      return fail("profile_missing");
    }
    const { error: insertError } = await createAdminSupabaseClient().from("profiles").insert({
      id: user.id,
      display_name: displayName,
      city_id: cityId,
      phone_e164: phone,
      phone_verified_at: user.phone_confirmed_at,
    });
    if (insertError)
      return fail(insertError.code === "23503" ? "invalid_profile" : "profile_missing");
    return { ok: true, data: null };
  } catch {
    return fail("unreachable");
  }
}
