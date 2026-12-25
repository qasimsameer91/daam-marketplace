"use server";

import { headers } from "next/headers";
import { redirect } from "@/lib/i18n/navigation";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import {
  adminLocaleSchema,
  adminNewPasswordSchema,
  adminResetSchema,
  adminSignInSchema,
  adminSignUpSchema,
  formFields,
} from "@/lib/validation/admin-auth";
import { claimAdmin, emailMayClaim, isDaamAdmin } from "./admin-claim";
import { ADMIN_LOGIN_PATH, resolveStaffAccess, supabaseConfigured } from "./admin-gate";
import { allowedClaimEmail, readClaimState, serviceRoleConfigured } from "./admin-session";
import { authCallbackUrl, pickOrigin } from "./auth-redirect";

/**
 * Admin sign-in, one-time admin sign-up and claim, password reset and sign-out.
 * Every action re-reads the session on the server; nothing from the form is trusted beyond the
 * validated email/password/locale. Results carry a code the form maps to a translated message.
 */
export type AdminAuthState =
  | { status: "idle" }
  | { status: "check_email" }
  | { status: "reset_sent" }
  | { status: "password_updated" }
  | {
      status: "error";
      code:
        | "invalid"
        | "not_configured"
        | "credentials"
        | "not_confirmed"
        | "signup_closed"
        | "signup_failed"
        | "weak_password"
        | "rate_limited"
        | "no_session"
        | "taken"
        | "not_allowed"
        | "failed";
    };

const fail = (code: Extract<AdminAuthState, { status: "error" }>["code"]): AdminAuthState => ({
  status: "error",
  code,
});

function authErrorCode(error: unknown): string {
  return typeof error === "object" && error && "code" in error ? String(error.code) : "";
}

/** HTTP status of a Supabase Auth error; 0 when the Auth server couldn't be reached. */
function authErrorStatus(error: unknown): number {
  return typeof error === "object" && error && "status" in error ? Number(error.status) || 0 : 0;
}

async function emailLinkOrigin(): Promise<string | null> {
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host");
  const proto = h.get("x-forwarded-proto") ?? "https";
  return pickOrigin([
    h.get("origin"),
    process.env.NEXT_PUBLIC_SITE_URL,
    host ? `${proto}://${host}` : null,
  ]);
}

type ServerClient = Awaited<ReturnType<typeof createServerSupabaseClient>>;

/** Staff go straight to the console; everyone else back to the sign-in page (claim / notice). */
async function isStaffNow(client: ServerClient): Promise<boolean> {
  try {
    const {
      data: { user },
    } = await client.auth.getUser();
    return isDaamAdmin(user) || (await resolveStaffAccess(client)) === "staff";
  } catch {
    return false;
  }
}

export async function signInAdmin(_prev: AdminAuthState, form: FormData): Promise<AdminAuthState> {
  const parsed = adminSignInSchema.safeParse(formFields(form, ["locale", "email", "password"]));
  if (!parsed.success) return fail("invalid");
  if (!supabaseConfigured()) return fail("not_configured");
  const { locale, email, password } = parsed.data;
  let staff = false;
  try {
    const client = await createServerSupabaseClient();
    const { error } = await client.auth.signInWithPassword({ email, password });
    if (error) {
      const code = authErrorCode(error);
      if (code === "email_not_confirmed") return fail("not_confirmed");
      if (code === "over_request_rate_limit") return fail("rate_limited");
      // Wrong email/password is a 400; anything else (network, 5xx) is not the visitor's fault.
      return fail(
        code === "invalid_credentials" || authErrorStatus(error) === 400 ? "credentials" : "failed",
      );
    }
    staff = await isStaffNow(client);
  } catch {
    return fail("failed");
  }
  return redirect({ href: staff ? "/admin" : ADMIN_LOGIN_PATH, locale });
}

/** Only while no admin has been claimed (and, if set, only for ADMIN_CLAIM_EMAIL). */
export async function signUpAdmin(_prev: AdminAuthState, form: FormData): Promise<AdminAuthState> {
  const parsed = adminSignUpSchema.safeParse(formFields(form, ["locale", "email", "password"]));
  if (!parsed.success) return fail("invalid");
  if (!serviceRoleConfigured()) return fail("not_configured");
  const { locale, email, password } = parsed.data;
  if ((await readClaimState()) !== "unclaimed") return fail("signup_closed");
  if (!emailMayClaim(email, allowedClaimEmail())) return fail("not_allowed");
  const origin = await emailLinkOrigin();
  let signedIn = false;
  try {
    const client = await createServerSupabaseClient();
    const { data, error } = await client.auth.signUp({
      email,
      password,
      options: origin
        ? { emailRedirectTo: authCallbackUrl(origin, `/${locale}${ADMIN_LOGIN_PATH}`) }
        : undefined,
    });
    if (error) {
      const code = authErrorCode(error);
      if (code === "weak_password") return fail("weak_password");
      if (code === "over_email_send_rate_limit" || code === "over_request_rate_limit")
        return fail("rate_limited");
      return fail("signup_failed");
    }
    // No session means the project requires email confirmation first.
    signedIn = Boolean(data.session);
  } catch {
    return fail("failed");
  }
  if (!signedIn) return { status: "check_email" };
  return redirect({ href: ADMIN_LOGIN_PATH, locale });
}

/** Always answers "sent" so the form never reveals whether an account exists. */
export async function requestAdminPasswordReset(
  _prev: AdminAuthState,
  form: FormData,
): Promise<AdminAuthState> {
  const parsed = adminResetSchema.safeParse(formFields(form, ["locale", "email"]));
  if (!parsed.success) return fail("invalid");
  if (!supabaseConfigured()) return fail("not_configured");
  const { locale, email } = parsed.data;
  const origin = await emailLinkOrigin();
  if (!origin) return fail("failed");
  try {
    const client = await createServerSupabaseClient();
    await client.auth.resetPasswordForEmail(email, {
      redirectTo: authCallbackUrl(origin, `/${locale}${ADMIN_LOGIN_PATH}/new-password`),
    });
  } catch {
    // Same answer either way.
  }
  return { status: "reset_sent" };
}

export async function setAdminNewPassword(
  _prev: AdminAuthState,
  form: FormData,
): Promise<AdminAuthState> {
  const parsed = adminNewPasswordSchema.safeParse(
    formFields(form, ["locale", "password", "confirm"]),
  );
  if (!parsed.success) return fail("invalid");
  if (!supabaseConfigured()) return fail("not_configured");
  try {
    const client = await createServerSupabaseClient();
    const {
      data: { user },
    } = await client.auth.getUser();
    if (!user) return fail("no_session");
    const { error } = await client.auth.updateUser({ password: parsed.data.password });
    if (error) {
      const code = authErrorCode(error);
      if (code === "weak_password" || code === "same_password") return fail("weak_password");
      return fail("failed");
    }
    return { status: "password_updated" };
  } catch {
    return fail("failed");
  }
}

export async function claimDaamAdmin(
  _prev: AdminAuthState,
  form: FormData,
): Promise<AdminAuthState> {
  const parsed = adminLocaleSchema.safeParse(formFields(form, ["locale"]));
  if (!parsed.success) return fail("invalid");
  if (!serviceRoleConfigured()) return fail("not_configured");
  const { locale } = parsed.data;
  try {
    const client = await createServerSupabaseClient();
    const {
      data: { user },
      error,
    } = await client.auth.getUser();
    if (error || !user) return fail("no_session");
    const result = await claimAdmin(createAdminSupabaseClient(), user, {
      allowedEmail: allowedClaimEmail(),
    });
    if (!result.ok) return fail(result.reason);
    // Refresh the session so the new app_metadata is in the next token too (the gate reads it
    // from the Auth server either way, so a failed refresh doesn't matter).
    await client.auth.refreshSession().catch(() => undefined);
  } catch {
    return fail("failed");
  }
  return redirect({ href: "/admin", locale });
}

export async function signOutAdmin(form: FormData): Promise<void> {
  const parsed = adminLocaleSchema.safeParse(formFields(form, ["locale"]));
  const locale = parsed.success ? parsed.data.locale : "en";
  if (supabaseConfigured()) {
    try {
      const client = await createServerSupabaseClient();
      await client.auth.signOut();
    } catch {
      // Still leave the console.
    }
  }
  redirect({ href: ADMIN_LOGIN_PATH, locale });
}
