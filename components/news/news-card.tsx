import { ArrowRight } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/lib/i18n/navigation";
import type { NewsArticle } from "@/lib/news/article";
import { newsHref } from "@/lib/news/categories";
import { NewsDate } from "./news-date";

/** One guide in a list: category, title, description and a "read" line. Whole card is the link. */
export function NewsCard({
  article,
  headingLevel = 2,
}: {
  article: NewsArticle;
  headingLevel?: 2 | 3;
}) {
  const t = useTranslations("News");
  const Heading = headingLevel === 2 ? "h2" : "h3";
  return (
    <article
      lang={article.locale}
      className="group relative flex w-full flex-col gap-3 rounded-card bg-muted p-5 transition-transform duration-(--duration-base) ease-(--ease-standard) focus-within:ring-2 focus-within:ring-ring hover:-translate-y-0.5 md:p-6 reduced-motion:transition-none reduced-motion:hover:translate-y-0"
    >
      <span className="w-fit rounded-chip bg-paper px-3 py-1 text-xs font-medium text-ink">
        {t(`categories.${article.category}`)}
      </span>
      <Heading className="text-xl leading-snug font-semibold text-balance">
        <Link
          href={newsHref(article.slug)}
          className="outline-none after:absolute after:inset-0 after:rounded-card after:content-['']"
        >
          {article.title}
        </Link>
      </Heading>
      <p className="text-base text-muted-foreground">{article.description}</p>
      {article.published ? <NewsDate date={article.published} /> : null}
      <span
        aria-hidden
        className="mt-auto inline-flex min-h-11 items-center gap-2 text-sm font-medium"
      >
        {t("read")}
        <ArrowRight className="size-4 rtl:-scale-x-100" />
      </span>
    </article>
  );
}
