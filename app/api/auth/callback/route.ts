import type { EmailOtpType } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import { supabaseConfigured } from "@/lib/auth/admin-gate";
import { safeAuthNext } from "@/lib/auth/auth-redirect";
import { createServerSupabaseClient } from "@/lib/supabase/server";

const OTP_TYPES: readonly EmailOtpType[] = ["signup", "recovery", "email", "magiclink", "invite"];

/**
 * Landing URL for Supabase auth emails (sign-up confirmation, password reset). Exchanges the PKCE
 * `code` (or a `token_hash` from a custom email template) for a session cookie, then sends the
 * visitor to an allow-listed admin page. Lives under /api so the locale proxy leaves it alone.
 */
export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const next = safeAuthNext(params.get("next"));
  const failed = new URL(`/${next.locale}/admin-login`, request.url);
  failed.searchParams.set("notice", "link_invalid");

  const code = params.get("code");
  const tokenHash = params.get("token_hash");
  const type = params.get("type") as EmailOtpType | null;
  if (!supabaseConfigured() || params.get("error") || (!code && !tokenHash)) {
    return noStore(NextResponse.redirect(failed));
  }

  try {
    const client = await createServerSupabaseClient();
    const { error } = code
      ? await client.auth.exchangeCodeForSession(code)
      : type && OTP_TYPES.includes(type)
        ? await client.auth.verifyOtp({ token_hash: tokenHash!, type })
        : { error: new Error("bad type") };
    if (error) return noStore(NextResponse.redirect(failed));
  } catch {
    return noStore(NextResponse.redirect(failed));
  }
  return noStore(NextResponse.redirect(new URL(next.path, request.url)));
}

function noStore(response: NextResponse) {
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}
