"use server";

import { createServerSupabaseClient } from "@/lib/supabase/server";
import { onboardingSchema, sendCodeSchema, verifyCodeSchema } from "@/lib/validation/user-auth";
import { getAuthMode } from "./auth-mode";
import { ensureMemberProfile } from "./member-profile";
import { RESEND_SECONDS, retryAfterSeconds } from "./phone-login";
import { isPhoneVerifyOn } from "./phone-verify-mode";
import {
  MEMBER_CITY_KEY,
  MEMBER_NAME_KEY,
  authPhoneToE164,
  memberDetails,
} from "./profile-onboarding";
import { mapUserAuthError, type UserAuthErrorCode } from "./user-auth-errors";

/**
 * Member details (onboarding) and the phone check before posting (real mode only). Every action
 * refuses unless `NEXT_PUBLIC_AUTH_MODE=real` and Supabase is configured, re-validates its input
 * with zod and re-reads the session on the server. Phone numbers and codes are never logged or
 * returned. Sign-in itself (Google / email) is in `member-auth-actions.ts`.
 */
export type UserAuthResult<T> =
  { ok: true; data: T } | { ok: false; error: UserAuthErrorCode; retryIn?: number };

const fail = <T>(error: UserAuthErrorCode, retryIn?: number): UserAuthResult<T> =>
  retryIn ? { ok: false, error, retryIn } : { ok: false, error };

function failFrom<T>(error: unknown, stage: "send" | "verify"): UserAuthResult<T> {
  const code = mapUserAuthError(error, stage);
  const message =
    typeof error === "object" && error && "message" in error ? String(error.message) : "";
  return fail(
    code,
    code === "rate_limited" ? (retryAfterSeconds(message) ?? RESEND_SECONDS) : undefined,
  );
}

/**
 * Onboarding: display name + city. Saved in the member's `user_metadata` (Daam keys), which
 * every signed-in member can write; no `profiles` row is needed to sign in. If the member already
 * has a profile (verified phone), its columns are updated too (column grant + `profiles_update_own`).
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

    if (cityId !== null) {
      const { data: city, error } = await client
        .from("cities")
        .select("id")
        .eq("id", cityId)
        .maybeSingle();
      if (error) return fail("failed");
      if (!city) return fail("invalid_profile");
    }

    const { data: updatedUser, error: metaError } = await client.auth.updateUser({
      data: { [MEMBER_NAME_KEY]: displayName, [MEMBER_CITY_KEY]: cityId },
    });
    if (metaError) return fail("failed");

    const { data: updated, error } = await client
      .from("profiles")
      .update({ display_name: displayName, city_id: cityId })
      .eq("id", user.id)
      .select("id");
    if (error) return fail(error.code === "23503" ? "invalid_profile" : "failed");

    // A member who confirmed a phone earlier but has no profile yet (trigger not applied).
    if ((!updated || updated.length === 0) && user.phone_confirmed_at) {
      await ensureMemberProfile(client, updatedUser.user ?? user).catch(() => undefined);
    }
    return { ok: true, data: null };
  } catch {
    return fail("unreachable");
  }
}

export type SellerPhoneStatus = {
  /**
   * The member may publish: a confirmed Pakistani mobile on their profile, or an admin switched
   * `phone_required_to_post` off (then they post chat-only). Same rule as `createListingCore`.
   */
  verified: boolean;
  /** `NEXT_PUBLIC_PHONE_VERIFY=on`: the wizard can ask for an SMS code. */
  phoneVerifyOn: boolean;
  /** Name or city still missing (the profile copies them). */
  needsDetails: boolean;
};

/** `phone_required_to_post` through posting_rules(); unreadable (e.g. not migrated) → required. */
async function phoneRequiredToPost(
  client: Awaited<ReturnType<typeof createServerSupabaseClient>>,
): Promise<boolean> {
  try {
    const { data, error } = await client.rpc("posting_rules");
    if (error || !data?.[0]) return true;
    return data[0].phone_required !== false;
  } catch {
    return true;
  }
}

/** What the sell wizard needs to know before uploading anything. */
export async function getSellerPhoneStatus(): Promise<UserAuthResult<SellerPhoneStatus>> {
  if (getAuthMode() !== "real") return fail("disabled");
  try {
    const client = await createServerSupabaseClient();
    const {
      data: { user },
      error: userError,
    } = await client.auth.getUser();
    if (userError || !user) return fail("no_session");
    const { data: profile, error } = await client
      .from("profiles")
      .select("display_name, city_id, phone_e164, phone_verified_at, is_suspended")
      .eq("id", user.id)
      .maybeSingle();
    if (error) return fail("failed");
    let hasPhone = Boolean(profile?.phone_e164 && profile.phone_verified_at);
    let exists = Boolean(profile);
    if (!exists && user.phone_confirmed_at) {
      const made = await ensureMemberProfile(client, user);
      exists = made === "exists" || made === "created";
      hasPhone = exists;
    }
    // Profiles exist from sign-up (migration 20261231120000); a phone-less one may still post
    // when the admin turned the phone rule off. Suspended members are refused at save time.
    const verified = hasPhone || (exists && !(await phoneRequiredToPost(client)));
    return {
      ok: true,
      data: {
        verified,
        phoneVerifyOn: isPhoneVerifyOn(),
        needsDetails: memberDetails(user.user_metadata, profile).needsOnboarding,
      },
    };
  } catch {
    return fail("unreachable");
  }
}

/**
 * Phone check, step 1: Supabase sends an SMS code to the new number for the signed-in member
 * (`updateUser({ phone })` → phone_change). Only with `NEXT_PUBLIC_PHONE_VERIFY=on`.
 */
export async function sendPhoneVerifyCode(input: {
  phone: string;
}): Promise<UserAuthResult<{ status: "code_sent"; resendIn: number } | { status: "verified" }>> {
  if (getAuthMode() !== "real") return fail("disabled");
  if (!isPhoneVerifyOn()) return fail("phone_off");
  const parsed = sendCodeSchema.safeParse(input);
  if (!parsed.success) return fail("invalid_phone");
  try {
    const client = await createServerSupabaseClient();
    const {
      data: { user },
      error: userError,
    } = await client.auth.getUser();
    if (userError || !user) return fail("no_session");

    // This exact number is already confirmed on the account: just make sure the profile exists.
    if (user.phone_confirmed_at && authPhoneToE164(user.phone) === parsed.data.phone) {
      const made = await ensureMemberProfile(client, user);
      return made === "exists" || made === "created"
        ? { ok: true, data: { status: "verified" } }
        : fail("profile_missing");
    }

    const { error } = await client.auth.updateUser({ phone: parsed.data.phone });
    if (error) return failFrom(error, "send");
    return { ok: true, data: { status: "code_sent", resendIn: RESEND_SECONDS } };
  } catch {
    return fail("unreachable");
  }
}

/** Phone check, step 2: confirm the SMS code, then make sure the profile row exists. */
export async function verifyPhoneVerifyCode(input: {
  phone: string;
  code: string;
}): Promise<UserAuthResult<null>> {
  if (getAuthMode() !== "real") return fail("disabled");
  if (!isPhoneVerifyOn()) return fail("phone_off");
  const parsed = verifyCodeSchema.safeParse(input);
  if (!parsed.success) {
    const phoneBad = parsed.error.issues.some((i) => i.path[0] === "phone");
    return fail(phoneBad ? "invalid_phone" : "invalid_code");
  }
  try {
    const client = await createServerSupabaseClient();
    const { error } = await client.auth.verifyOtp({
      phone: parsed.data.phone,
      token: parsed.data.code,
      type: "phone_change",
    });
    if (error) return failFrom(error, "verify");

    // Read the Auth server's own record (confirmed phone), never what the browser sent.
    const {
      data: { user },
    } = await client.auth.getUser();
    if (!user) return fail("no_session");
    const made = await ensureMemberProfile(client, user);
    if (made === "exists" || made === "created") return { ok: true, data: null };
    return fail(made === "no_phone" ? "failed" : "profile_missing");
  } catch {
    return fail("unreachable");
  }
}
