/** Public site origin for canonical URLs and JSON-LD (no trailing slash). */
export function siteUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL ?? "https://pakfon.com").replace(/\/+$/, "");
}

/** Absolute URL for a locale-prefixed path, e.g. absoluteUrl("en", "/listing/x"). */
export function absoluteUrl(locale: string, path: string): string {
  const clean = path.startsWith("/") ? path : `/${path}`;
  return `${siteUrl()}/${locale}${clean === "/" ? "" : clean}`;
}

/** Public support mailbox (owner approved 31 Dec 2026). The only public contact; no phone number. */
export const SUPPORT_EMAIL = "hello@pakfon.com";
