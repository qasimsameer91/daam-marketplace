import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { DAAM_LAPTOPS } from "@/lib/mock/daam-laptops";
import { DAAM_PC_PARTS } from "@/lib/mock/daam-pc-parts";
import { daamListings } from "@/lib/mock/marketplace";
import { pageAlternates } from "./alternates";
import { buildRobots } from "./robots";
import { buildSitemap, newsPages, sitemapPages, storePages } from "./sitemap";

vi.mock("server-only", () => ({}));

const ORIGIN = "https://daam.example";

beforeEach(() => vi.stubEnv("NEXT_PUBLIC_SITE_URL", `${ORIGIN}/`));
afterEach(() => vi.unstubAllEnvs());

describe("sitemap", () => {
  it("has every store section and product page", () => {
    const paths = new Set(storePages().map((p) => p.path));
    for (const p of ["/store", "/store/laptops", "/store/pc"]) {
      expect(paths.has(p)).toBe(true);
    }
    // Daam does not sell phone cases (owner, 31 Dec 2026): no case pages in the sitemap.
    expect([...paths].some((p) => p.startsWith("/store/cases"))).toBe(false);
    for (const l of DAAM_LAPTOPS) expect(paths.has(`/store/laptops/${l.slug}`)).toBe(true);
    for (const p of DAAM_PC_PARTS) expect(paths.has(`/store/pc/${p.slug}`)).toBe(true);
    for (const p of daamListings) expect(paths.has(p.href)).toBe(true);
    expect([...paths].some((p) => p.includes("?"))).toBe(false);
  });

  it("lists each page once per locale, no duplicates", () => {
    const entries = buildSitemap();
    const pages = sitemapPages();
    expect(entries).toHaveLength(pages.length * 2);
    expect(new Set(entries.map((e) => e.url)).size).toBe(entries.length);
    expect(new Set(pages.map((p) => p.path)).size).toBe(pages.length);
    expect(pages.length).toBeGreaterThanOrEqual(
      5 + daamListings.length + DAAM_LAPTOPS.length + DAAM_PC_PARTS.length,
    );
  });

  it("uses absolute URLs with en + ur + x-default alternates", () => {
    const entries = buildSitemap();
    for (const e of entries) {
      expect(e.url.startsWith(`${ORIGIN}/en`) || e.url.startsWith(`${ORIGIN}/ur`)).toBe(true);
      const langs = e.alternates?.languages as Record<string, string>;
      expect(Object.keys(langs).sort()).toEqual(["en", "ur", "x-default"]);
      expect(Object.values(langs).every((u) => u.startsWith(`${ORIGIN}/`))).toBe(true);
      expect(Object.values(langs)).toContain(e.url);
      expect(langs["x-default"]).toBe(langs.en);
    }
    const part = DAAM_PC_PARTS[0]!;
    const urls = entries.map((e) => e.url);
    expect(urls).toContain(`${ORIGIN}/en/store/pc/${part.slug}`);
    expect(urls).toContain(`${ORIGIN}/ur/store/pc/${part.slug}`);
    expect(urls).toContain(`${ORIGIN}/en`);
    expect(urls).toContain(`${ORIGIN}/en/brands`);
    expect(urls).toContain(`${ORIGIN}/en/phones/samsung`);
    expect(urls).toContain(`${ORIGIN}/ur/phones/apple`);
    expect(urls).not.toContain(`${ORIGIN}/en/phones/other`);
    const withImages = entries.filter((e) => e.images?.length);
    expect(withImages.length).toBeGreaterThan(100);
    expect(withImages.every((e) => e.images!.every((i) => i.startsWith("https://")))).toBe(true);
  });

  it("gives every store page a valid date and priority", () => {
    for (const p of storePages()) {
      expect(p.lastModified).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(p.priority).toBeGreaterThan(0);
      expect(p.priority).toBeLessThanOrEqual(1);
    }
  });
});

describe("news in the sitemap", () => {
  it("lists the index, non-empty categories and every guide in both locales", () => {
    const paths = newsPages().map((p) => p.path);
    expect(paths).toContain("/news");
    expect(paths).toContain("/news/pta-registration-step-by-step");
    expect(paths).toContain("/news/used-phone-buying-checklist");
    expect(paths).toContain("/news/warranty-vs-non-warranty-phones-pakistan");
    expect(paths).toContain("/news/category/pta");
    const urls = buildSitemap().map((e) => e.url);
    expect(urls).toContain(`${ORIGIN}/en/news/used-phone-buying-checklist`);
    expect(urls).toContain(`${ORIGIN}/ur/news/used-phone-buying-checklist`);
    expect(urls).toContain(`${ORIGIN}/ur/news`);
  });

  it("gives undated guides no lastModified", () => {
    for (const p of newsPages()) {
      if (p.lastModified) expect(p.lastModified).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
    expect(
      newsPages().find((p) => p.path === "/news/used-phone-buying-checklist")?.lastModified,
    ).toBeUndefined();
  });
});

describe("pageAlternates", () => {
  it("gives the canonical of this locale and both languages", () => {
    expect(pageAlternates("ur", "/store/laptops")).toEqual({
      canonical: `${ORIGIN}/ur/store/laptops`,
      languages: {
        en: `${ORIGIN}/en/store/laptops`,
        ur: `${ORIGIN}/ur/store/laptops`,
        "x-default": `${ORIGIN}/en/store/laptops`,
      },
    });
  });
});

describe("robots", () => {
  it("lets crawlers into production and points at the sitemap", () => {
    const r = buildRobots("production");
    const rule = Array.isArray(r.rules) ? r.rules[0]! : r.rules;
    expect(rule.allow).toBe("/");
    expect(rule.disallow).toContain("/ur/store/checkout");
    expect(rule.disallow).toContain("/api/");
    expect(rule.disallow).toContain("/admin");
    expect(rule.disallow).toContain("/login");
    expect(r.sitemap).toBe(`${ORIGIN}/sitemap.xml`);
  });

  it("keeps preview deployments out of search", () => {
    const r = buildRobots("preview");
    const rule = Array.isArray(r.rules) ? r.rules[0]! : r.rules;
    expect(rule.disallow).toBe("/");
  });
});
