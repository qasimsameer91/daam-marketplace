import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Inter } from "next/font/google";
import localFont from "next/font/local";
import { notFound } from "next/navigation";
import { locale as rootLocale } from "next/root-params";
import { NextIntlClientProvider } from "next-intl";
import { getMessages, getTranslations } from "next-intl/server";
import { AppProviders } from "@/components/providers/app-providers";
import { pickClientMessages } from "@/lib/i18n/client-messages";
import { getDirection, isAppLocale, locales } from "@/lib/i18n/routing";
import { brandColors } from "@/lib/design/tokens";
import { getThemeScript } from "@/lib/design/theme-script";
import { cn } from "@/lib/utils";
import "../globals.css";
import { SiteRise } from "@/components/motion/site-rise";
import "@/components/landing/landing.css";
import "@/components/landing/fix-store.css";
import "@/components/landing/fix-market.css";
import { Suspense } from "react";
import { JsonLd } from "@/components/seo/json-ld";
import { BRAND } from "@/lib/brand";
import { organizationWebsiteJsonLd } from "@/lib/seo/json-ld";
import { defaultShareImages } from "@/lib/seo/metadata";
import { siteUrl } from "@/lib/site";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

// Display face for headings, prices and the [ PAKFON ] wordmark (the .dc.html design pack).
const bricolage = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

// Urdu only: not preloaded, and their variables are attached only on /ur, so English pages never
// download them. These are Google Fonts' own "arabic" subset files (OFL, see app/fonts/README.md),
// self-hosted through next/font/local because next/font/google also registers each family's Latin
// subset: Latin words and digits on Urdu pages would then draw in Noto's Latin instead of the site's
// Latin face. With the Arabic-script unicode-range below, they fall through to the Latin stack.
// No metric fallback: its local Times New Roman would claim those Latin characters too.

// Body and UI text: Naskh, compact and easy to read at small sizes (variable font, 400–700).
const notoNaskh = localFont({
  src: [
    { path: "../fonts/noto-naskh-arabic-arabic-var.woff2", weight: "400 700", style: "normal" },
  ],
  variable: "--font-noto-naskh",
  preload: false,
  display: "swap",
  adjustFontFallback: false,
  // Arabic-script letters, Urdu digits and joiners only (Google's "arabic" subset range).
  // next/font needs literal options, so this range is repeated in both calls.
  declarations: [
    {
      prop: "unicode-range",
      value:
        "U+0600-06FF, U+0750-077F, U+0870-0891, U+0897-08E1, U+08E3-08FF, U+200C-200E, U+2010-2011, U+204F, U+2E41, U+FB50-FDFF, U+FE70-FE74, U+FE76-FEFC",
    },
  ],
});
// Headings (h1–h3) and big display titles only: Nastaliq, tall and calligraphic.
const notoNastaliq = localFont({
  src: [
    { path: "../fonts/noto-nastaliq-urdu-arabic-var.woff2", weight: "400 700", style: "normal" },
  ],
  variable: "--font-noto-nastaliq",
  preload: false,
  display: "swap",
  adjustFontFallback: false,
  // Arabic-script letters, Urdu digits and joiners only (Google's "arabic" subset range).
  // next/font needs literal options, so this range is repeated in both calls.
  declarations: [
    {
      prop: "unicode-range",
      value:
        "U+0600-06FF, U+0750-077F, U+0870-0891, U+0897-08E1, U+08E3-08FF, U+200C-200E, U+2010-2011, U+204F, U+2E41, U+FB50-FDFF, U+FE70-FE74, U+FE76-FEFC",
    },
  ],
});

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Metadata");
  const locale = await rootLocale();
  const share = defaultShareImages();
  // No canonical/OG url here: child pages set their own via pageMetadata(), and
  // a layout canonical would be inherited by every page. Home sets its own too.
  return {
    metadataBase: new URL(siteUrl()),
    title: t("title"),
    description: t("description"),
    applicationName: BRAND.name,
    icons: {
      icon: [
        { url: "/favicon.ico", sizes: "any" },
        { url: "/brand/pakfon-icon-192.png", sizes: "192x192", type: "image/png" },
      ],
      apple: [{ url: "/brand/pakfon-apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
    },
    openGraph: {
      type: "website",
      siteName: BRAND.name,
      locale: locale === "ur" ? "ur_PK" : "en_PK",
      alternateLocale: [locale === "ur" ? "en_PK" : "ur_PK"],
      ...share.openGraph,
    },
    twitter: share.twitter,
    robots: { index: true, follow: true },
    // Search engine ownership tags. Public codes from Google Search Console / Bing Webmaster
    // (not secrets), set as Vercel env vars so a new code needs no code change.
    ...searchVerification(),
    // Pinterest website claim for pinterest.com/pakfonpk (public verification code, not a secret).
    other: { "p:domain_verify": "ea90ea19003ab85f307f4c35a409d162" },
  };
}

/** Google / Bing site-verification meta tags, only when their env var is set. */
function searchVerification(): Pick<Metadata, "verification"> {
  const google = process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION?.trim();
  const bing = process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION?.trim();
  if (!google && !bing) return {};
  return {
    verification: {
      ...(google ? { google } : {}),
      ...(bing ? { other: { "msvalidate.01": bing } } : {}),
    },
  };
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: brandColors.paper },
    { media: "(prefers-color-scheme: dark)", color: brandColors.paper },
  ],
};

export default async function LocaleLayout({ children }: LayoutProps<"/[locale]">) {
  const locale = await rootLocale();
  if (!isAppLocale(locale)) notFound();
  const dir = getDirection(locale);

  return (
    <html
      lang={locale}
      dir={dir}
      // theme-init.js may set data-theme before hydration.
      suppressHydrationWarning
      className={cn(
        inter.variable,
        bricolage.variable,
        locale === "ur" && notoNaskh.variable,
        locale === "ur" && notoNastaliq.variable,
        "h-full antialiased",
      )}
    >
      <head>
        {/* Trusted, tracked public asset: apply the theme without a blocking network round trip.
            React warns about <script> children in dev only; it still runs on first server paint. */}
        <script>{await getThemeScript()}</script>
      </head>
      <body className="flex min-h-full flex-col">
        <JsonLd data={organizationWebsiteJsonLd(locale, siteUrl())} />
        <NextIntlClientProvider messages={pickClientMessages(await getMessages())}>
          <AppProviders dir={dir}>{children}</AppProviders>
          <Suspense>
            <SiteRise />
          </Suspense>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
