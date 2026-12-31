import { useTranslations } from "next-intl";
import { Link } from "@/lib/i18n/navigation";
import { NEWS_CATEGORIES, newsCategoryHref, type NewsCategory } from "@/lib/news/categories";
import { cn } from "@/lib/utils";

/** "All" + one chip per category. Wraps onto new lines, so it never scrolls sideways at 360px. */
export function CategoryChips({ active }: { active: NewsCategory | null }) {
  const t = useTranslations("News");
  const chips: { href: string; label: string; current: boolean }[] = [
    { href: "/news", label: t("all"), current: active === null },
    ...NEWS_CATEGORIES.map((c) => ({
      href: newsCategoryHref(c),
      label: t(`categories.${c}`),
      current: active === c,
    })),
  ];
  return (
    <nav aria-label={t("categoriesLabel")}>
      <ul className="flex flex-wrap gap-2">
        {chips.map((chip) => (
          <li key={chip.href}>
            <Link
              href={chip.href}
              aria-current={chip.current ? "page" : undefined}
              className={cn(
                "inline-flex min-h-11 items-center rounded-chip border px-4 text-sm font-medium",
                chip.current
                  ? "border-transparent bg-lime text-ink"
                  : "border-border bg-paper text-ink hover:bg-muted",
              )}
            >
              {chip.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
