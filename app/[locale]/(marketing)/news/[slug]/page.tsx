import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { ArticleView } from "@/components/news/article-view";
import { JsonLd } from "@/components/seo/json-ld";
import { isAppLocale } from "@/lib/i18n/routing";
import { newsCategoryHref, newsHref } from "@/lib/news/categories";
import { newsArticle, newsSlugs, relatedNews } from "@/lib/news/content";
import { articleJsonLd, breadcrumbJsonLd } from "@/lib/seo/json-ld";
import { pageMetadata } from "@/lib/seo/metadata";
import { absoluteUrl, siteUrl } from "@/lib/site";

export function generateStaticParams() {
  return newsSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/news/[slug]">): Promise<Metadata> {
  const { locale: raw, slug } = await params;
  const locale = isAppLocale(raw) ? raw : "en";
  const article = newsArticle(locale, slug);
  if (!article) return {};
  const meta = pageMetadata({
    locale,
    path: newsHref(slug),
    title: `${article.title} | Pakfon`,
    description: article.description,
  });
  return {
    ...meta,
    openGraph: {
      ...meta.openGraph,
      type: "article",
      ...(article.published ? { publishedTime: article.published } : {}),
    },
  };
}

export default async function NewsArticlePage({ params }: PageProps<"/[locale]/news/[slug]">) {
  const { locale: raw, slug } = await params;
  const locale = isAppLocale(raw) ? raw : "en";
  const article = newsArticle(locale, slug);
  if (!article) notFound();
  const t = await getTranslations({ locale, namespace: "News" });
  const category = t(`categories.${article.category}`);
  const url = absoluteUrl(locale, newsHref(slug));
  return (
    <>
      <JsonLd
        data={articleJsonLd({
          headline: article.title,
          description: article.description,
          url,
          site: siteUrl(),
          locale: article.locale,
          section: category,
          published: article.published,
        })}
      />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Pakfon", url: absoluteUrl(locale, "/") },
          { name: t("title"), url: absoluteUrl(locale, "/news") },
          { name: category, url: absoluteUrl(locale, newsCategoryHref(article.category)) },
          { name: article.title, url },
        ])}
      />
      <ArticleView article={article} related={relatedNews(locale, article)} />
    </>
  );
}
