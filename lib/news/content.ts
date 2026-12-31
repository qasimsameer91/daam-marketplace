import "server-only";
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { NEWS_CATEGORIES, type NewsCategory } from "./categories";
import { parseArticle, parseFileName, type NewsArticle, type NewsLocale } from "./article";

/**
 * Guides & News are static files in `content/news` (owner decision 2026-12-31: no database, no
 * forum). They are read once per server process — at build time for the prerendered pages.
 */
const CONTENT_DIR = path.join(process.cwd(), "content", "news");

let cache: NewsArticle[] | null = null;

function loadAll(): NewsArticle[] {
  if (cache) return cache;
  const files = readdirSync(CONTENT_DIR)
    .filter((f) => parseFileName(f))
    .sort();
  cache = files.map((f) => parseArticle(f, readFileSync(path.join(CONTENT_DIR, f), "utf8")));
  return cache;
}

/** Newest first when dated; undated guides keep a stable title order after dated ones. */
function byDateThenTitle(a: NewsArticle, b: NewsArticle): number {
  if (a.published && b.published) return b.published.localeCompare(a.published);
  if (a.published) return -1;
  if (b.published) return 1;
  return a.slug.localeCompare(b.slug);
}

/** Every slug that has at least one language version. */
export function newsSlugs(): string[] {
  return [...new Set(loadAll().map((a) => a.slug))].sort();
}

/**
 * One guide per slug in this locale; a slug written only in English is shown in English
 * (its `locale` field says so, so the page can set lang/dir on the article).
 */
export function newsArticles(locale: NewsLocale): NewsArticle[] {
  const all = loadAll();
  return newsSlugs()
    .map((slug) => {
      const inLocale = all.find((a) => a.slug === slug && a.locale === locale);
      return inLocale ?? all.find((a) => a.slug === slug && a.locale === "en") ?? null;
    })
    .filter((a): a is NewsArticle => a !== null)
    .sort(byDateThenTitle);
}

export function newsArticle(locale: NewsLocale, slug: string): NewsArticle | null {
  return newsArticles(locale).find((a) => a.slug === slug) ?? null;
}

export function newsByCategory(locale: NewsLocale, category: NewsCategory): NewsArticle[] {
  return newsArticles(locale).filter((a) => a.category === category);
}

/** Up to `limit` other guides: same category first, then the rest. */
export function relatedNews(locale: NewsLocale, article: NewsArticle, limit = 3): NewsArticle[] {
  const others = newsArticles(locale).filter((a) => a.slug !== article.slug);
  const same = others.filter((a) => a.category === article.category);
  const rest = others.filter((a) => a.category !== article.category);
  return [...same, ...rest].slice(0, limit);
}

/** Categories that currently have at least one guide (the others are noindex empty pages). */
export function nonEmptyNewsCategories(): NewsCategory[] {
  const used = new Set(loadAll().map((a) => a.category));
  return NEWS_CATEGORIES.filter((c) => used.has(c));
}
