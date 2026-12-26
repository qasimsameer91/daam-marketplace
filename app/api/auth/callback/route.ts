import type { EmailOtpType } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import { supabaseConfigured } from "@/lib/auth/admin-gate";
import { isRealAuth } from "@/lib/auth/auth-mode";
import { resolveAuthNext, type AuthNext } from "@/lib/auth/auth-redirect";
import { memberDetails } from "@/lib/auth/profile-onboarding";
import { createServerSupabaseClient } from "@/lib/supabase/server";

const OTP_TYPES: readonly EmailOtpType[] = ["signup", "recovery", "email", "magiclink", "invite"];

/**
 * Landing URL for Supabase auth emails (sign-up confirmation, email sign-in link, password reset)
 * and for Google sign-in. Exchanges the PKCE `code` (or a `token_hash` from a custom email
 * template) for a session cookie, then sends the visitor to an allow-listed page
 * (`resolveAuthNext`): the admin-login pages exactly as before, or — with member sign-in on
 * (`NEXT_PUBLIC_AUTH_MODE=real`) — the member login / new-password pages or a member page.
 * Lives under /api so the locale proxy leaves it alone.
 */
export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const resolved = resolveAuthNext(params.get("next"));
  // Member targets only exist with real member sign-in; otherwise behave exactly as before.
  const next: AuthNext =
    resolved.kind === "member" && !isRealAuth()
      ? { kind: "admin", path: `/${resolved.locale}/admin-login`, locale: resolved.locale }
      : resolved;
  const providerError = Boolean(params.get("error"));
  const failed = failedUrl(next, request.url, providerError);

  const code = params.get("code");
  const tokenHash = params.get("token_hash");
  const type = params.get("type") as EmailOtpType | null;
  if (!supabaseConfigured() || providerError || (!code && !tokenHash)) {
    return noStore(NextResponse.redirect(failed));
  }

  let target = next.path;
  try {
    const client = await createServerSupabaseClient();
    const { data, error } = code
      ? await client.auth.exchangeCodeForSession(code)
      : type && OTP_TYPES.includes(type)
        ? await client.auth.verifyOtp({ token_hash: tokenHash!, type })
        : { data: { user: null }, error: new Error("bad type") };
    if (error) return noStore(NextResponse.redirect(failed));
    // A member who already has a name + city goes straight on; otherwise the login page shows
    // the onboarding step (and then continues to the same `next`).
    if (next.kind === "member" && !next.reset && data.user) {
      if (!memberDetails(data.user.user_metadata, null).needsOnboarding) {
        target = `/${next.locale}${next.memberNext}`;
      }
    }
  } catch {
    return noStore(NextResponse.redirect(failed));
  }
  return noStore(NextResponse.redirect(new URL(target, request.url)));
}

function failedUrl(next: AuthNext, base: string, providerError: boolean): URL {
  if (next.kind === "admin") {
    const url = new URL(`/${next.locale}/admin-login`, base);
    url.searchParams.set("notice", "link_invalid");
    return url;
  }
  const url = new URL(`/${next.locale}/login`, base);
  url.searchParams.set("notice", providerError && !next.reset ? "oauth_failed" : "link_invalid");
  return url;
}

function noStore(response: NextResponse) {
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}
