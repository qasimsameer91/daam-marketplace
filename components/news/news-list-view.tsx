import { Newspaper, Rss } from "lucide-react";
import { useTranslations } from "next-intl";
import { EmptyState } from "@/components/daam/empty-state";
import { StaticPage } from "@/components/marketplace/static-page";
import { Button } from "@/components/ui/button";
import { Link } from "@/lib/i18n/navigation";
import type { NewsArticle } from "@/lib/news/article";
import type { NewsCategory } from "@/lib/news/categories";
import { CategoryChips } from "./category-chips";
import { NewsCard } from "./news-card";

/** Shared body of /news and /news/category/[category]: chips, count, cards or the empty state. */
export function NewsListView({
  title,
  intro,
  active,
  articles,
}: {
  title: string;
  intro: string;
  active: NewsCategory | null;
  articles: NewsArticle[];
}) {
  const t = useTranslations("News");
  return (
    <StaticPage title={title} intro={intro}>
      <CategoryChips active={active} />
      {articles.length ? (
        <>
          <p className="text-sm text-muted-foreground" aria-live="polite">
            {t("count", { count: articles.length })}
          </p>
          <ul className="grid gap-4 md:grid-cols-2">
            {articles.map((article) => (
              <li key={article.slug} className="flex">
                <NewsCard article={article} />
              </li>
            ))}
          </ul>
        </>
      ) : (
        <EmptyState
          icon={Newspaper}
          title={t("emptyTitle")}
          description={t("emptyBody")}
          action={
            <Button asChild variant="secondary">
              <Link href="/news">{t("emptyCta")}</Link>
            </Button>
          }
        />
      )}
      <a
        href="/news/rss.xml"
        className="inline-flex min-h-11 w-fit items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
      >
        <Rss aria-hidden className="size-4" />
        {t("rss")}
      </a>
    </StaticPage>
  );
}
