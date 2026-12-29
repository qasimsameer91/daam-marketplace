import { locales, routing, type AppLocale } from "@/lib/i18n/routing";
import { absoluteUrl } from "@/lib/site";

/**
 * hreflang map for one locale-free path ("/store/pc"): every app locale plus `x-default`
 * (the default locale). Absolute URLs, the same shape for the sitemap and for page metadata.
 */
export function languageAlternates(path: string): Record<AppLocale | "x-default", string> {
  const map = Object.fromEntries(locales.map((l) => [l, absoluteUrl(l, path)])) as Record<
    AppLocale,
    string
  >;
  return { ...map, "x-default": absoluteUrl(routing.defaultLocale, path) };
}

/**
 * `alternates` for a page's `generateMetadata`: canonical URL of this locale's page plus the
 * language alternates. Usage: `alternates: pageAlternates(locale, laptopHref(l))`.
 */
export function pageAlternates(
  locale: AppLocale,
  path: string,
): { canonical: string; languages: Record<AppLocale | "x-default", string> } {
  return { canonical: absoluteUrl(locale, path), languages: languageAlternates(path) };
}
