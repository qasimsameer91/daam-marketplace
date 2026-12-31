import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { NewsListView } from "@/components/news/news-list-view";
import { JsonLd } from "@/components/seo/json-ld";
import { isAppLocale } from "@/lib/i18n/routing";
import { NEWS_CATEGORIES, isNewsCategory, newsCategoryHref } from "@/lib/news/categories";
import { newsByCategory } from "@/lib/news/content";
import { breadcrumbJsonLd } from "@/lib/seo/json-ld";
import { pageMetadata } from "@/lib/seo/metadata";
import { absoluteUrl } from "@/lib/site";

export function generateStaticParams() {
  return NEWS_CATEGORIES.map((category) => ({ category }));
}

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/news/category/[category]">): Promise<Metadata> {
  const { locale: raw, category } = await params;
  if (!isNewsCategory(category)) return {};
  const locale = isAppLocale(raw) ? raw : "en";
  const t = await getTranslations({ locale, namespace: "News" });
  const label = t(`categories.${category}`);
  return pageMetadata({
    locale,
    path: newsCategoryHref(category),
    title: `${t("categoryMetaTitle", { category: label })} | Pakfon`,
    description: t("categoryIntro", { category: label }),
    // An empty category is a thin page: keep it out of search until it has guides.
    noindex: newsByCategory(locale, category).length === 0,
  });
}

export default async function NewsCategoryPage({
  params,
}: PageProps<"/[locale]/news/category/[category]">) {
  const { locale: raw, category } = await params;
  if (!isNewsCategory(category)) notFound();
  const locale = isAppLocale(raw) ? raw : "en";
  const t = await getTranslations({ locale, namespace: "News" });
  const label = t(`categories.${category}`);
  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Pakfon", url: absoluteUrl(locale, "/") },
          { name: t("title"), url: absoluteUrl(locale, "/news") },
          { name: label, url: absoluteUrl(locale, newsCategoryHref(category)) },
        ])}
      />
      <NewsListView
        title={label}
        intro={t("categoryIntro", { category: label })}
        active={category}
        articles={newsByCategory(locale, category)}
      />
    </>
  );
}
