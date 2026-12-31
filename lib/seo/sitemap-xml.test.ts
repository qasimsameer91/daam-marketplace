import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { sitemapPages } from "./sitemap";
import {
  isSitemapSection,
  modelPages,
  sectionPages,
  SITEMAP_SECTIONS,
  sitemapIndexXml,
  urlsetXml,
} from "./sitemap-xml";

vi.mock("server-only", () => ({}));

const ORIGIN = "https://daam.example";
beforeEach(() => vi.stubEnv("NEXT_PUBLIC_SITE_URL", ORIGIN));
afterEach(() => vi.unstubAllEnvs());

describe("sitemap sections", () => {
  it("covers every page exactly once across the sections", () => {
    const all = sitemapPages().map((p) => p.path);
    const split = SITEMAP_SECTIONS.filter((s) => s !== "models").flatMap((s) =>
      sectionPages(s).map((p) => p.path),
    );
    expect(split.sort()).toEqual([...all].sort());
  });

  it("puts store pages in their own sections", () => {
    expect(sectionPages("laptops").every((p) => p.path.startsWith("/store/laptops"))).toBe(true);
    expect(sectionPages("pc-parts").every((p) => p.path.startsWith("/store/pc"))).toBe(true);
    expect(sectionPages("guides").every((p) => p.path.startsWith("/news"))).toBe(true);
    expect(sectionPages("phones").map((p) => p.path)).toContain("/store");
    expect(sectionPages("pages").map((p) => p.path)).toContain("/");
  });

  it("lists model price pages once, skipping 'other'", () => {
    const pages = modelPages([
      { brand: "samsung", slug: "galaxy-a05" },
      { brand: "samsung", slug: "galaxy-a05" },
      { brand: "other", slug: "x" },
    ]);
    expect(pages.map((p) => p.path)).toEqual(["/phones/samsung/galaxy-a05"]);
  });

  it("writes an index and valid urlsets", () => {
    const index = sitemapIndexXml();
    for (const s of SITEMAP_SECTIONS) expect(index).toContain(`${ORIGIN}/sitemaps/${s}.xml`);
    const xml = urlsetXml(modelPages([{ brand: "apple", slug: "iphone-15" }]));
    expect(xml).toContain(`<loc>${ORIGIN}/en/phones/apple/iphone-15</loc>`);
    expect(xml).toContain(`hreflang="ur" href="${ORIGIN}/ur/phones/apple/iphone-15"`);
    expect(xml).toContain(`hreflang="x-default"`);
    expect(isSitemapSection("pages")).toBe(true);
    expect(isSitemapSection("nope")).toBe(false);
  });
});
