import type { Metadata } from "next";
import { BRAND } from "@/lib/brand";
import { isAppLocale, type AppLocale } from "@/lib/i18n/routing";
import { pageAlternates } from "@/lib/seo/alternates";
import { absoluteUrl, siteUrl } from "@/lib/site";

/** Default social share card (scripts/generate-og-image.py → public/og-image.png). */
export const OG_IMAGE = {
  path: "/og-image.png",
  width: 1200,
  height: 630,
  alt: `${BRAND.name}: ${BRAND.tagline}`,
} as const;

/** The default share card as an absolute URL with its size and alt text, for OpenGraph. */
export function defaultOgImage(): { url: string; width: number; height: number; alt: string } {
  return {
    url: `${siteUrl()}${OG_IMAGE.path}`,
    width: OG_IMAGE.width,
    height: OG_IMAGE.height,
    alt: OG_IMAGE.alt,
  };
}

/**
 * OpenGraph images + Twitter card for the root layout. Every page that sets its own `openGraph`
 * replaces the layout's whole object (Next.js merges metadata shallowly), so pageMetadata()
 * adds the same default card when the page has no picture of its own.
 */
export function defaultShareImages(): Pick<Metadata, "openGraph" | "twitter"> {
  const og = defaultOgImage();
  return {
    openGraph: { images: [og] },
    twitter: { card: "summary_large_image", images: [{ url: og.url, alt: og.alt }] },
  };
}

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
  const og = defaultOgImage();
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
      images: input.image ? [{ url: input.image, alt: input.title }] : [og],
    },
    twitter: {
      card: "summary_large_image",
      title: input.title,
      description,
      images: input.image ? [input.image] : [{ url: og.url, alt: og.alt }],
    },
    ...(input.noindex ? { robots: { index: false, follow: true } } : {}),
  };
}
