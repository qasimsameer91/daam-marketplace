import type { MetadataRoute } from "next";
import { routing } from "@/lib/i18n/routing";
import { DAAM_LAPTOPS } from "@/lib/mock/daam-laptops";
import { DAAM_PC_PARTS } from "@/lib/mock/daam-pc-parts";
import { brands, daamListings } from "@/lib/mock/marketplace";
import { newsCategoryHref, newsHref } from "@/lib/news/categories";
import { newsArticles, nonEmptyNewsCategories } from "@/lib/news/content";
import { laptopHref } from "@/lib/store/laptops";
import { partHref } from "@/lib/store/pc-parts";
import { absoluteUrl } from "@/lib/site";
import { languageAlternates } from "./alternates";

type Entry = MetadataRoute.Sitemap[number];
type ChangeFrequency = NonNullable<Entry["changeFrequency"]>;

/**
 * When each catalogue's data was last regenerated (YYYY-MM-DD). Bump the matching date when a
 * generator rewrites its file: phones = lib/mock/marketplace.ts + daam-store-variants,
 * laptops = lib/mock/daam-laptops.ts, pc = lib/mock/daam-pc-parts.ts (price watch).
 * A fixed date is honest; "now" on every build would tell crawlers everything changed.
 */
export const CATALOGUE_UPDATED = {
  phones: "2026-12-29",
  laptops: "2026-12-29",
  pc: "2026-12-29",
  cases: "2026-12-29",
} as const;

/** Content pages that exist in both locales and are meant to be found (no forms, no account). */
const STATIC_PAGES: { path: string; priority: number; changeFrequency: ChangeFrequency }[] = [
  { path: "/", priority: 1, changeFrequency: "daily" },
  { path: "/phones", priority: 0.8, changeFrequency: "daily" },
  { path: "/brands", priority: 0.7, changeFrequency: "weekly" },
  { path: "/phone-doctor", priority: 0.7, changeFrequency: "weekly" },
  { path: "/pta-guide", priority: 0.8, changeFrequency: "monthly" },
  { path: "/safety", priority: 0.5, changeFrequency: "monthly" },
  { path: "/for-shops", priority: 0.5, changeFrequency: "monthly" },
  { path: "/about", priority: 0.4, changeFrequency: "monthly" },
  { path: "/help", priority: 0.4, changeFrequency: "monthly" },
  { path: "/contact", priority: 0.3, changeFrequency: "yearly" },
  { path: "/terms", priority: 0.2, changeFrequency: "yearly" },
  { path: "/privacy", priority: 0.2, changeFrequency: "yearly" },
];

/** One locale-free page of the site, before it is expanded into one entry per locale. */
export type SitemapPage = {
  path: string;
  /** Absolute image URLs for image search (one hero image per product page). */
  images?: string[];
  lastModified?: string;
  changeFrequency: ChangeFrequency;
  priority: number;
};

/** Every Daam Store page: phones, laptops, PC parts and the custom case studio. */
export function storePages(): SitemapPage[] {
  const pages: SitemapPage[] = [
    {
      path: "/store",
      lastModified: CATALOGUE_UPDATED.phones,
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      path: "/store/brands",
      lastModified: CATALOGUE_UPDATED.phones,
      changeFrequency: "weekly",
      priority: 0.5,
    },
    {
      path: "/store/laptops",
      lastModified: CATALOGUE_UPDATED.laptops,
      changeFrequency: "daily",
      priority: 0.8,
    },
    {
      path: "/store/pc",
      lastModified: CATALOGUE_UPDATED.pc,
      changeFrequency: "daily",
      priority: 0.8,
    },
    {
      path: "/store/cases",
      lastModified: CATALOGUE_UPDATED.cases,
      changeFrequency: "weekly",
      priority: 0.6,
    },
  ];
  for (const phone of daamListings) {
    pages.push({
      path: phone.href,
      lastModified: CATALOGUE_UPDATED.phones,
      changeFrequency: "weekly",
      priority: phone.unavailable ? 0.3 : 0.7,
      ...(phone.imageUrl ? { images: [phone.imageUrl] } : {}),
    });
  }
  for (const laptop of DAAM_LAPTOPS) {
    pages.push({
      path: laptopHref(laptop),
      lastModified: CATALOGUE_UPDATED.laptops,
      changeFrequency: "weekly",
      priority: laptop.available ? 0.6 : 0.3,
    });
  }
  for (const part of DAAM_PC_PARTS) {
    pages.push({
      path: partHref(part),
      lastModified: CATALOGUE_UPDATED.pc,
      changeFrequency: "daily",
      priority: part.available ? 0.6 : 0.3,
    });
  }
  return pages;
}

/**
 * Guides & News: the index, categories that have guides (empty ones are noindex) and every guide.
 * A guide's lastModified is its `published` date when the owner has set one; otherwise none.
 */
export function newsPages(): SitemapPage[] {
  const pages: SitemapPage[] = [{ path: "/news", changeFrequency: "weekly", priority: 0.6 }];
  for (const category of nonEmptyNewsCategories()) {
    pages.push({ path: newsCategoryHref(category), changeFrequency: "weekly", priority: 0.4 });
  }
  for (const article of newsArticles("en")) {
    pages.push({
      path: newsHref(article.slug),
      changeFrequency: "monthly",
      priority: 0.6,
      ...(article.published ? { lastModified: article.published } : {}),
    });
  }
  return pages;
}

/** All pages of the sitemap, de-duplicated by path (first one wins). */
export function sitemapPages(): SitemapPage[] {
  const seen = new Set<string>();
  const out: SitemapPage[] = [];
  const brandPages: SitemapPage[] = brands
    .filter((b) => b.slug !== "other")
    .map((b) => ({
      path: `/phones/${b.slug}`,
      changeFrequency: "daily" as const,
      priority: 0.7,
    }));
  for (const page of [...STATIC_PAGES, ...newsPages(), ...brandPages, ...storePages()]) {
    if (seen.has(page.path)) continue;
    seen.add(page.path);
    out.push(page);
  }
  return out;
}

/**
 * The sitemap: one `<url>` per page per locale (en + ur), each listing every locale (and
 * x-default) as an hreflang alternate, as Google asks for localized pages.
 */
export function buildSitemap(): MetadataRoute.Sitemap {
  return sitemapPages().flatMap((page) => {
    const languages = languageAlternates(page.path);
    return routing.locales.map((locale): Entry => ({
      url: absoluteUrl(locale, page.path),
      ...(page.lastModified ? { lastModified: page.lastModified } : {}),
      changeFrequency: page.changeFrequency,
      priority: page.priority,
      alternates: { languages },
      ...(page.images?.length ? { images: page.images } : {}),
    }));
  });
}
