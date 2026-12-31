import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";
import { buildSitemap, newsPages, sitemapPages, storePages, type SitemapPage } from "./sitemap";

type Entry = MetadataRoute.Sitemap[number];

/**
 * The sitemap is split into sections so each file stays small and Search Console shows coverage
 * per section. /sitemap.xml is the index; each section lives at /sitemaps/<section>.xml.
 */
export const SITEMAP_SECTIONS = [
  "pages",
  "guides",
  "phones",
  "laptops",
  "pc-parts",
  "models",
] as const;
export type SitemapSection = (typeof SITEMAP_SECTIONS)[number];

export function isSitemapSection(value: string): value is SitemapSection {
  return (SITEMAP_SECTIONS as readonly string[]).includes(value);
}

export const sectionUrl = (section: SitemapSection) => `${siteUrl()}/sitemaps/${section}.xml`;

/** Which section a store page belongs to, by its path. */
function storeSection(path: string): SitemapSection {
  if (path.startsWith("/store/laptops")) return "laptops";
  if (path.startsWith("/store/pc")) return "pc-parts";
  return "phones";
}

/** Locale-free pages of one section. `models` comes from the catalogue and is passed in. */
export function sectionPages(section: SitemapSection, models: SitemapPage[] = []): SitemapPage[] {
  if (section === "models") return models;
  if (section === "guides") return newsPages();
  if (section === "pages") {
    const elsewhere = new Set([...newsPages(), ...storePages()].map((p) => p.path));
    return sitemapPages().filter((p) => !elsewhere.has(p.path));
  }
  return storePages().filter((p) => storeSection(p.path) === section);
}

/** Model price pages (/phones/<brand>/<model>) for every catalogue model. */
export function modelPages(models: readonly { brand: string; slug: string }[]): SitemapPage[] {
  const seen = new Set<string>();
  const out: SitemapPage[] = [];
  for (const m of models) {
    const path = `/phones/${m.brand}/${m.slug}`;
    if (m.brand === "other" || seen.has(path)) continue;
    seen.add(path);
    out.push({ path, changeFrequency: "weekly", priority: 0.6 });
  }
  return out;
}

const escape = (s: string) =>
  s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");

/** XML for one section: one <url> per page per locale with hreflang alternates and images. */
export function urlsetXml(pages: SitemapPage[]): string {
  const entries: Entry[] = buildSitemap(pages);
  const body = entries
    .map((e) => {
      const langs = Object.entries((e.alternates?.languages ?? {}) as Record<string, string>)
        .map(([l, href]) => `<xhtml:link rel="alternate" hreflang="${l}" href="${escape(href)}"/>`)
        .join("");
      const images = (e.images ?? [])
        .map((i) => `<image:image><image:loc>${escape(i)}</image:loc></image:image>`)
        .join("");
      const lastmod = e.lastModified ? `<lastmod>${String(e.lastModified)}</lastmod>` : "";
      return `<url><loc>${escape(e.url)}</loc>${langs}${images}${lastmod}<changefreq>${e.changeFrequency}</changefreq><priority>${e.priority}</priority></url>`;
    })
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${body}\n</urlset>\n`;
}

/** /sitemap.xml: the index of every section file. */
export function sitemapIndexXml(sections: readonly SitemapSection[] = SITEMAP_SECTIONS): string {
  const body = sections
    .map((s) => `<sitemap><loc>${escape(sectionUrl(s))}</loc></sitemap>`)
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</sitemapindex>\n`;
}

export const XML_HEADERS = {
  "Content-Type": "application/xml; charset=utf-8",
  "Cache-Control": "public, max-age=3600, stale-while-revalidate=86400",
} as const;
