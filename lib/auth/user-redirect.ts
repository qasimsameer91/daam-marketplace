import { isAppLocale, type AppLocale } from "@/lib/i18n/routing";

/**
 * Member-only sections. With real sign-in on, `proxy.ts` sends signed-out visitors to
 * `/[locale]/login?next=<path>`. (In demo mode these pages stay open and show the sample account.)
 */
export const PROTECTED_SECTIONS = ["dashboard", "sell", "messages", "notifications"] as const;

const PROTECTED_PATH = new RegExp(`^/([^/]+)/(?:${PROTECTED_SECTIONS.join("|")})(?:/|$)`);

/** Returns the locale when `pathname` is a member-only page (`/en/dashboard`, `/ur/sell`, …). */
export function matchProtectedPath(pathname: string): AppLocale | null {
  const locale = PROTECTED_PATH.exec(pathname)?.[1];
  return isAppLocale(locale) ? locale : null;
}

/** Where the default "after sign-in" lands (locale-free, for the next-intl router). */
export const AFTER_LOGIN_PATH = "/dashboard";

/** Only a member-only path, made of plain URL characters, may be a `next` target. */
const SAFE_NEXT = new RegExp(`^/(?:${PROTECTED_SECTIONS.join("|")})(?:/[A-Za-z0-9._~-]+)*/?$`);

/**
 * Validates `?next=` from the login URL. Returns a locale-free path inside the member sections, or
 * the dashboard for anything else (other sites, `//host`, `/\host`, `..`, query strings, …).
 */
export function safeUserNext(next: string | null | undefined): string {
  if (!next || next.length > 200) return AFTER_LOGIN_PATH;
  if (!SAFE_NEXT.test(next) || next.includes("..")) return AFTER_LOGIN_PATH;
  return next;
}

/** Login URL for a signed-out visitor of `pathname` (`/en/dashboard/listings` → `/en/login?next=/dashboard/listings`). */
export function loginRedirectPath(locale: AppLocale, pathname: string): string {
  const withoutLocale = pathname.slice(locale.length + 1) || "/";
  const next = safeUserNext(withoutLocale);
  const query = next === AFTER_LOGIN_PATH ? "" : `?next=${encodeURIComponent(next)}`;
  return `/${locale}/login${query}`;
}
