import { useLocale, useTranslations } from "next-intl";

/** "Published 5 January 2027" — only rendered when a guide has a real `published` date. */
export function NewsDate({ date }: { date: string }) {
  const t = useTranslations("News");
  const locale = useLocale();
  const label = new Intl.DateTimeFormat(locale === "ur" ? "ur-PK" : "en-PK", {
    dateStyle: "long",
    timeZone: "UTC",
  }).format(new Date(`${date}T00:00:00Z`));
  return (
    <p className="text-sm text-muted-foreground">
      <time dateTime={date}>{t("published", { date: label })}</time>
    </p>
  );
}
