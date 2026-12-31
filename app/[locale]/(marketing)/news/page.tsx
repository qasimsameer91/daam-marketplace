import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { NewsListView } from "@/components/news/news-list-view";
import { isAppLocale } from "@/lib/i18n/routing";
import { newsArticles } from "@/lib/news/content";
import { pageMetadata } from "@/lib/seo/metadata";
import { siteUrl } from "@/lib/site";

export async function generateMetadata({ params }: PageProps<"/[locale]/news">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({
    locale: isAppLocale(locale) ? locale : "en",
    namespace: "News",
  });
  const meta = pageMetadata({
    locale,
    path: "/news",
    title: `${t("metaTitle")} | Pakfon`,
    description: t("intro"),
  });
  return {
    ...meta,
    alternates: {
      ...meta.alternates,
      types: { "application/rss+xml": `${siteUrl()}/news/rss.xml` },
    },
  };
}

export default async function NewsIndexPage({ params }: PageProps<"/[locale]/news">) {
  const { locale: raw } = await params;
  const locale = isAppLocale(raw) ? raw : "en";
  const t = await getTranslations({ locale, namespace: "News" });
  return (
    <NewsListView
      title={t("title")}
      intro={t("intro")}
      active={null}
      articles={newsArticles(locale)}
    />
  );
}
