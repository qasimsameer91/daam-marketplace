import { BookOpenCheck, ChevronRight, Languages } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { ApShell } from "@/components/landing/ap-shell";
import { PageSection } from "@/components/marketplace/static-page";
import { Button } from "@/components/ui/button";
import { Link } from "@/lib/i18n/navigation";
import type { NewsArticle } from "@/lib/news/article";
import { newsCategoryHref } from "@/lib/news/categories";
import { MarkdownBody } from "./markdown-body";
import { NewsCard } from "./news-card";
import { NewsDate } from "./news-date";

/** A guide page: breadcrumb, title, body, sources, PTA cross-link and related guides. */
export function ArticleView({
  article,
  related,
}: {
  article: NewsArticle;
  related: NewsArticle[];
}) {
  const t = useTranslations("News");
  const locale = useLocale();
  const categoryLabel = t(`categories.${article.category}`);
  // A slug without an Urdu file is shown in English: mark the language so it reads LTR.
  const foreign = article.locale !== locale;
  const crumbs = [
    { href: "/", label: t("home") },
    { href: "/news", label: t("title") },
    { href: newsCategoryHref(article.category), label: categoryLabel },
  ];

  return (
    <ApShell className="ap-static">
      <header className="ap-static-head">
        <div className="ap-wrap ap-static-inner">
          <nav aria-label={t("breadcrumb")} className="mb-6 text-sm text-muted-foreground">
            <ol className="flex flex-wrap items-center gap-x-1 gap-y-1">
              {crumbs.map((crumb) => (
                <li key={crumb.href} className="inline-flex items-center gap-1">
                  <Link
                    href={crumb.href}
                    className="inline-flex min-h-11 items-center hover:text-foreground"
                  >
                    {crumb.label}
                  </Link>
                  <ChevronRight aria-hidden className="size-4 rtl:-scale-x-100" />
                </li>
              ))}
            </ol>
          </nav>
          <div lang={article.locale} dir={foreign ? "ltr" : undefined}>
            <h1 className="ap-store-title ap-news-title ap-rise">{article.title}</h1>
            <p className="ap-static-intro ap-news-intro ap-rise">{article.description}</p>
            {article.published ? (
              <div className="mt-4">
                <NewsDate date={article.published} />
              </div>
            ) : null}
          </div>
        </div>
      </header>
      <main className="ap-wrap ap-static-inner ap-static-body">
        {foreign ? (
          <p className="flex items-center gap-2 rounded-card bg-muted p-4 text-sm">
            <Languages aria-hidden className="size-4 shrink-0" />
            {t("englishOnly")}
          </p>
        ) : null}
        <article
          lang={article.locale}
          dir={foreign ? "ltr" : undefined}
          className="ap-news-body flex flex-col gap-4"
        >
          <MarkdownBody blocks={article.blocks} />
        </article>

        {article.sources ? (
          <PageSection id="sources" title={t("sources")}>
            <p lang={article.locale} className="text-muted-foreground">
              {article.sources}
            </p>
          </PageSection>
        ) : null}

        {article.category === "pta" ? (
          <PageSection id="pta-guide" title={t("ptaGuideTitle")}>
            <p className="text-muted-foreground">{t("ptaGuideBody")}</p>
            <Button asChild variant="secondary" className="w-fit">
              <Link href="/pta-guide">
                <BookOpenCheck aria-hidden />
                {t("ptaGuideCta")}
              </Link>
            </Button>
          </PageSection>
        ) : null}

        {related.length ? (
          <section aria-labelledby="related" className="flex flex-col gap-4 pt-4">
            <h2 id="related" className="ap-static-h2">
              {t("related")}
            </h2>
            <ul className="grid gap-4 md:grid-cols-2">
              {related.map((r) => (
                <li key={r.slug} className="flex">
                  <NewsCard article={r} headingLevel={3} />
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </main>
    </ApShell>
  );
}
