import type { Metadata } from "next";
import { BRAND } from "@/lib/brand";
import { isAppLocale, type AppLocale } from "@/lib/i18n/routing";
import { pageAlternates } from "@/lib/seo/alternates";
import { absoluteUrl } from "@/lib/site";

/**
 * Page metadata with canonical + hreflang + OpenGraph/Twitter, all on pakfon.com
 * (via NEXT_PUBLIC_SITE_URL). Use in every indexable page's generateMetadata so
 * no page inherits the home title or lacks a canonical.
 */
export function pageMetadata(input: {
  locale: string;
  /** Locale-free path, e.g. "/store" or "/" for home. */
  path: string;
  title: string;
  description?: string;
  image?: string | null;
  noindex?: boolean;
}): Metadata {
  const locale: AppLocale = isAppLocale(input.locale) ? input.locale : "en";
  const url = absoluteUrl(locale, input.path);
  const description = input.description ?? BRAND.description;
  return {
    title: input.title,
    description,
    alternates: pageAlternates(locale, input.path),
    openGraph: {
      type: "website",
      siteName: BRAND.name,
      url,
      title: input.title,
      description,
      locale: locale === "ur" ? "ur_PK" : "en_PK",
      alternateLocale: [locale === "ur" ? "en_PK" : "ur_PK"],
      ...(input.image ? { images: [{ url: input.image, alt: input.title }] } : {}),
    },
    twitter: {
      card: input.image ? "summary_large_image" : "summary",
      title: input.title,
      description,
      ...(input.image ? { images: [input.image] } : {}),
    },
    ...(input.noindex ? { robots: { index: false, follow: true } } : {}),
  };
}
