import { isAppLocale, routing, type AppLocale } from "@/lib/i18n/routing";

/** Pages an auth email link may land on after `/api/auth/callback`. Nothing else is allowed. */
const NEXT_PATH = /^\/([a-z]{2})\/admin-login(\/new-password)?$/;

/** Validates the callback's `next` value; anything unexpected falls back to the admin sign-in. */
export function safeAuthNext(next: string | null | undefined): { path: string; locale: AppLocale } {
  const match = next ? NEXT_PATH.exec(next) : null;
  const locale = match?.[1];
  if (match && isAppLocale(locale)) return { path: match[0], locale };
  return { path: `/${routing.defaultLocale}/admin-login`, locale: routing.defaultLocale };
}

/** Callback URL put in sign-up and reset emails. Supabase only follows allow-listed URLs. */
export function authCallbackUrl(origin: string, next: string): string {
  const url = new URL("/api/auth/callback", origin);
  url.searchParams.set("next", next);
  return url.toString();
}

/** Picks the site origin for email links: the request's Origin, then NEXT_PUBLIC_SITE_URL. */
export function pickOrigin(candidates: ReadonlyArray<string | null | undefined>): string | null {
  for (const candidate of candidates) {
    if (!candidate) continue;
    try {
      const url = new URL(candidate);
      if (url.protocol === "https:" || url.protocol === "http:") return url.origin;
    } catch {
      // try the next one
    }
  }
  return null;
}
