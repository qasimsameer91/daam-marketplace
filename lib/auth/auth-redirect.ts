import { isAppLocale, routing, type AppLocale } from "@/lib/i18n/routing";
import { AFTER_LOGIN_PATH, safeUserNext } from "./user-redirect";

/** Pages an auth email link may land on after `/api/auth/callback`. Nothing else is allowed. */
const NEXT_PATH = /^\/([a-z]{2})\/admin-login(\/new-password)?$/;

/** Validates the callback's `next` value; anything unexpected falls back to the admin sign-in. */
export function safeAuthNext(next: string | null | undefined): { path: string; locale: AppLocale } {
  const match = next ? NEXT_PATH.exec(next) : null;
  const locale = match?.[1];
  if (match && isAppLocale(locale)) return { path: match[0], locale };
  return { path: `/${routing.defaultLocale}/admin-login`, locale: routing.defaultLocale };
}

/**
 * Where `/api/auth/callback` may send a visitor, by who the email / OAuth flow was for.
 * - `admin`: the two admin-login pages (unchanged rules, see `safeAuthNext`).
 * - `member`: `/[locale]/login/new-password` (reset link), or `/[locale]/login` with an optional
 *   `?next=<member page>` (Google, sign-up confirmation, email code link). `memberNext` is that
 *   page, re-checked with `safeUserNext` (dashboard / sell / messages / notifications only).
 * Anything else falls back to the admin sign-in, as before.
 */
export type AuthNext =
  | { kind: "admin"; path: string; locale: AppLocale }
  | { kind: "member"; path: string; locale: AppLocale; reset: boolean; memberNext: string };

const MEMBER_PATH = /^\/([a-z]{2})\/login(\/new-password)?$/;

export function resolveAuthNext(next: string | null | undefined): AuthNext {
  if (next && next.length <= 400 && !next.includes("#")) {
    const [path = "", query, ...rest] = next.split("?");
    const match = rest.length === 0 ? MEMBER_PATH.exec(path) : null;
    const locale = match?.[1];
    if (match && isAppLocale(locale)) {
      const reset = Boolean(match[2]);
      if (reset && query === undefined) {
        return { kind: "member", path, locale, reset, memberNext: AFTER_LOGIN_PATH };
      }
      if (!reset) {
        const params = new URLSearchParams(query ?? "");
        const keys = [...params.keys()];
        if (keys.every((k) => k === "next") && keys.length <= 1) {
          const memberNext = safeUserNext(params.get("next"));
          return {
            kind: "member",
            path: memberLoginPath(locale, memberNext),
            locale,
            reset,
            memberNext,
          };
        }
      }
    }
  }
  return { kind: "admin", ...safeAuthNext(next) };
}

/** `/[locale]/login`, with `?next=` only when it isn't the default dashboard. */
export function memberLoginPath(locale: AppLocale, next: string = AFTER_LOGIN_PATH): string {
  const safe = safeUserNext(next);
  return safe === AFTER_LOGIN_PATH
    ? `/${locale}/login`
    : `/${locale}/login?next=${encodeURIComponent(safe)}`;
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
