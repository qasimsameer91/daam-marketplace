import { getTranslations } from "next-intl/server";
import { newsHref } from "@/lib/news/categories";
import { newsArticles } from "@/lib/news/content";
import { buildRss } from "@/lib/news/rss";
import { absoluteUrl, siteUrl } from "@/lib/site";

/**
 * /news/rss.xml — English Guides & News feed, prerendered at build time from content/news.
 * Guides have no publish date until the owner sets one, so their items carry no pubDate.
 */
export async function GET() {
  const t = await getTranslations({ locale: "en", namespace: "News" });
  const xml = buildRss({
    title: `${t("title")} | Pakfon`,
    description: t("rssDescription"),
    link: absoluteUrl("en", "/news"),
    selfUrl: `${siteUrl()}/news/rss.xml`,
    language: "en-PK",
    items: newsArticles("en").map((a) => ({
      title: a.title,
      description: a.description,
      url: absoluteUrl("en", newsHref(a.slug)),
      category: t(`categories.${a.category}`),
      published: a.published,
    })),
  });
  return new Response(xml, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600, stale-while-revalidate=86400",
    },
  });
}
