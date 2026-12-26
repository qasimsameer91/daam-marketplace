"use server";

import { createServerSupabaseClient } from "@/lib/supabase/server";
import {
  memberEmailCodeSchema,
  memberEmailLinkSchema,
  memberNewPasswordSchema,
  memberOAuthSchema,
  memberSignInSchema,
  memberSignUpSchema,
} from "@/lib/validation/member-auth";
import type { AppLocale } from "@/lib/i18n/routing";
import { getAuthMode } from "./auth-mode";
import { authCallbackUrl, memberLoginPath } from "./auth-redirect";
import { mapMemberAuthError, type MemberAuthErrorCode } from "./member-auth-errors";
import { RESEND_SECONDS, retryAfterSeconds } from "./phone-login";
import { requestOrigin } from "./request-origin";
import { safeUserNext } from "./user-redirect";

/**
 * Member sign-in with Google, email + password, or a one-time email code (all free in Supabase).
 * Real mode only: every action refuses with `disabled` unless `NEXT_PUBLIC_AUTH_MODE=real` and
 * Supabase is configured. Inputs are re-validated with zod, `next` is re-checked against the
 * member allow list, and emails, passwords and codes are never logged or returned.
 *
 * Answers never say whether an email has an account (sign-up, resend and reset always look the
 * same), so the forms can't be used to look people up.
 */
export type MemberAuthResult<T> =
  { ok: true; data: T } | { ok: false; error: MemberAuthErrorCode; retryIn?: number };

const fail = <T>(error: MemberAuthErrorCode, retryIn?: number): MemberAuthResult<T> =>
  retryIn ? { ok: false, error, retryIn } : { ok: false, error };

function failFrom<T>(
  error: { message?: string } | unknown,
  stage: Parameters<typeof mapMemberAuthError>[1],
): MemberAuthResult<T> {
  const code = mapMemberAuthError(error, stage);
  const message =
    typeof error === "object" && error && "message" in error ? String(error.message) : "";
  return fail(
    code,
    code === "rate_limited" ? (retryAfterSeconds(message) ?? RESEND_SECONDS) : undefined,
  );
}

const off = () => getAuthMode() !== "real";

/** Callback URL for links in emails / Google: lands on the member login, then `next`. */
async function memberCallback(locale: AppLocale, next?: string): Promise<string | null> {
  const origin = await requestOrigin();
  return origin ? authCallbackUrl(origin, memberLoginPath(locale, safeUserNext(next))) : null;
}

export async function signInWithEmailPassword(input: {
  email: string;
  password: string;
}): Promise<MemberAuthResult<null>> {
  if (off()) return fail("disabled");
  const parsed = memberSignInSchema.safeParse(input);
  if (!parsed.success) {
    const emailBad = parsed.error.issues.some((i) => i.path[0] === "email");
    return fail(emailBad ? "invalid_email" : "invalid_password");
  }
  try {
    const client = await createServerSupabaseClient();
    const { error } = await client.auth.signInWithPassword(parsed.data);
    if (error) return failFrom(error, "sign_in");
    return { ok: true, data: null };
  } catch {
    return fail("unreachable");
  }
}

/**
 * New account with email + password. When the project asks for email confirmation (the Supabase
 * default) there is no session yet: the member gets "check your email". An email that already has
 * an account gets the same answer (Supabase sends nothing new and reveals nothing).
 */
export async function signUpWithEmailPassword(input: {
  email: string;
  password: string;
  locale: AppLocale;
  next?: string;
}): Promise<MemberAuthResult<{ status: "signed_in" | "check_email" }>> {
  if (off()) return fail("disabled");
  const parsed = memberSignUpSchema.safeParse(input);
  if (!parsed.success) {
    const emailBad = parsed.error.issues.some((i) => i.path[0] === "email");
    return fail(emailBad ? "invalid_email" : "invalid_password");
  }
  const { email, password, locale, next } = parsed.data;
  try {
    const redirect = await memberCallback(locale, next);
    const client = await createServerSupabaseClient();
    const { data, error } = await client.auth.signUp({
      email,
      password,
      options: redirect ? { emailRedirectTo: redirect } : undefined,
    });
    if (error) return failFrom(error, "sign_up");
    return { ok: true, data: { status: data.session ? "signed_in" : "check_email" } };
  } catch {
    return fail("unreachable");
  }
}

/** Sends the sign-up confirmation email again. Same answer whether or not the email exists. */
export async function resendConfirmationEmail(input: {
  email: string;
  locale: AppLocale;
  next?: string;
}): Promise<MemberAuthResult<{ resendIn: number }>> {
  if (off()) return fail("disabled");
  const parsed = memberEmailLinkSchema.safeParse(input);
  if (!parsed.success) return fail("invalid_email");
  const { email, locale, next } = parsed.data;
  try {
    const redirect = await memberCallback(locale, next);
    const client = await createServerSupabaseClient();
    const { error } = await client.auth.resend({
      type: "signup",
      email,
      options: redirect ? { emailRedirectTo: redirect } : undefined,
    });
    if (error) {
      const result = failFrom<{ resendIn: number }>(error, "send");
      if (!result.ok && (result.error === "rate_limited" || result.error === "unreachable"))
        return result;
    }
    return { ok: true, data: { resendIn: RESEND_SECONDS } };
  } catch {
    return fail("unreachable");
  }
}

/**
 * "Email me a code": Supabase emails a one-time code (and a sign-in link) and makes the account on
 * first use. The code only shows in the email when the "Magic Link" template has `{{ .Token }}`.
 */
export async function sendEmailCode(input: {
  email: string;
  locale: AppLocale;
  next?: string;
}): Promise<MemberAuthResult<{ resendIn: number }>> {
  if (off()) return fail("disabled");
  const parsed = memberEmailLinkSchema.safeParse(input);
  if (!parsed.success) return fail("invalid_email");
  const { email, locale, next } = parsed.data;
  try {
    const redirect = await memberCallback(locale, next);
    const client = await createServerSupabaseClient();
    const { error } = await client.auth.signInWithOtp({
      email,
      options: { shouldCreateUser: true, ...(redirect ? { emailRedirectTo: redirect } : {}) },
    });
    if (error) return failFrom(error, "send");
    return { ok: true, data: { resendIn: RESEND_SECONDS } };
  } catch {
    return fail("unreachable");
  }
}

export async function verifyEmailCode(input: {
  email: string;
  code: string;
}): Promise<MemberAuthResult<null>> {
  if (off()) return fail("disabled");
  const parsed = memberEmailCodeSchema.safeParse(input);
  if (!parsed.success) {
    const emailBad = parsed.error.issues.some((i) => i.path[0] === "email");
    return fail(emailBad ? "invalid_email" : "invalid_code");
  }
  try {
    const client = await createServerSupabaseClient();
    const { data, error } = await client.auth.verifyOtp({
      email: parsed.data.email,
      token: parsed.data.code,
      type: "email",
    });
    if (error || !data.session) return error ? failFrom(error, "verify") : fail("failed");
    return { ok: true, data: null };
  } catch {
    return fail("unreachable");
  }
}

/** Member password reset (the admin one lives on /admin-login). Always answers "sent". */
export async function requestMemberPasswordReset(input: {
  email: string;
  locale: AppLocale;
}): Promise<MemberAuthResult<null>> {
  if (off()) return fail("disabled");
  const parsed = memberEmailLinkSchema.safeParse(input);
  if (!parsed.success) return fail("invalid_email");
  const { email, locale } = parsed.data;
  try {
    const origin = await requestOrigin();
    if (!origin) return fail("failed");
    const client = await createServerSupabaseClient();
    const { error } = await client.auth.resetPasswordForEmail(email, {
      redirectTo: authCallbackUrl(origin, `/${locale}/login/new-password`),
    });
    if (error) {
      const result = failFrom<null>(error, "send");
      if (!result.ok && result.error === "rate_limited") return result;
    }
    return { ok: true, data: null };
  } catch {
    return fail("unreachable");
  }
}

/** New password after the reset link (the callback has set a session). */
export async function setMemberNewPassword(input: {
  password: string;
  confirm: string;
}): Promise<MemberAuthResult<null>> {
  if (off()) return fail("disabled");
  const parsed = memberNewPasswordSchema.safeParse(input);
  if (!parsed.success) {
    const mismatch = parsed.error.issues.some((i) => i.path[0] === "confirm");
    return fail(mismatch ? "password_mismatch" : "invalid_password");
  }
  try {
    const client = await createServerSupabaseClient();
    const {
      data: { user },
    } = await client.auth.getUser();
    if (!user) return fail("no_session");
    const { error } = await client.auth.updateUser({ password: parsed.data.password });
    if (error) return failFrom(error, "update");
    return { ok: true, data: null };
  } catch {
    return fail("unreachable");
  }
}

type AuthSettings = { external?: Record<string, unknown> };

/**
 * Starts "Continue with Google". Returns the Supabase authorize URL for the browser to open (the
 * PKCE verifier is stored in a cookie by this action). Checks first that the Google provider is
 * switched on in Supabase, so a member never lands on a raw "provider is not enabled" page.
 */
export async function startGoogleSignIn(input: {
  locale: AppLocale;
  next?: string;
}): Promise<MemberAuthResult<{ url: string }>> {
  if (off()) return fail("disabled");
  const parsed = memberOAuthSchema.safeParse(input);
  if (!parsed.success) return fail("failed");
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL!.replace(/\/+$/, "");
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
  try {
    const settings = await fetch(`${base}/auth/v1/settings`, {
      headers: { apikey: key },
      cache: "no-store",
    });
    if (!settings.ok) return fail("unreachable");
    const body = (await settings.json()) as AuthSettings;
    if (body.external?.google !== true) return fail("provider_off");

    const redirectTo = await memberCallback(parsed.data.locale, parsed.data.next);
    if (!redirectTo) return fail("failed");
    const client = await createServerSupabaseClient();
    const { data, error } = await client.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo },
    });
    if (error || !data.url) return error ? failFrom(error, "sign_in") : fail("failed");
    if (!isSupabaseAuthorizeUrl(data.url, base)) return fail("failed");
    return { ok: true, data: { url: data.url } };
  } catch {
    return fail("unreachable");
  }
}

/** Only ever send the browser to this project's own `/auth/v1/authorize`. */
function isSupabaseAuthorizeUrl(url: string, base: string): boolean {
  try {
    const target = new URL(url);
    const expected = new URL(`${base}/auth/v1/authorize`);
    return target.origin === expected.origin && target.pathname === expected.pathname;
  } catch {
    return false;
  }
}
