import { BadgeCheck, MapPin, ShieldCheck, Sparkles, UserRound } from "lucide-react";
import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { pageMetadata } from "@/lib/seo/metadata";

import { FaqList } from "@/components/marketplace/faq-list";
import { PageSection, StaticPage } from "@/components/marketplace/static-page";
import { JsonLd } from "@/components/seo/json-ld";
import { ABOUT_FAQ_KEYS, faqItems } from "@/lib/content/faq";
import { getSeedContentBlocks } from "@/lib/content/seed-content-blocks";
import { isAppLocale } from "@/lib/i18n/routing";
import { faqPageJsonLd, founderJsonLd } from "@/lib/seo/json-ld";
import { SUPPORT_EMAIL, siteUrl } from "@/lib/site";

export async function generateMetadata(): Promise<Metadata> {
  const [locale, t] = await Promise.all([getLocale(), getTranslations("Pages.about")]);
  return pageMetadata({
    locale,
    path: "/about",
    title: `${t("title")} | Pakfon`,
    description: t("intro"),
  });
}

export default async function AboutPage() {
  const locale = await getLocale();
  const [t, copy] = await Promise.all([
    getTranslations("Pages.about"),
    getSeedContentBlocks(isAppLocale(locale) ? locale : "en"),
  ]);
  const facts = faqItems(copy, ABOUT_FAQ_KEYS);
  const promises = [
    { q: "q1", body: "q1Body", Icon: ShieldCheck },
    { q: "q2", body: "q2Body", Icon: BadgeCheck },
    { q: "q3", body: "q3Body", Icon: Sparkles },
  ] as const;

  return (
    <StaticPage title={t("title")} intro={t("intro")}>
      <JsonLd data={faqPageJsonLd(facts)} />
      <JsonLd data={founderJsonLd(siteUrl())} />
      <PageSection id="facts" title={t("factsTitle")}>
        <FaqList items={facts} />
      </PageSection>
      <PageSection id="founder" title={t("founderTitle")}>
        <div className="flex gap-4 rounded-card border border-border p-5">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-lime text-ink">
            <UserRound aria-hidden className="size-5" />
          </span>
          <div className="min-w-0">
            <h3 className="font-semibold">{t("founderName")}</h3>
            <p className="text-sm text-muted-foreground">{t("founderRole")}</p>
            <p className="mt-3">{t("founderBody")}</p>
            <p className="mt-2 text-sm text-muted-foreground">
              {t("founderContact", { email: SUPPORT_EMAIL })}
            </p>
          </div>
        </div>
      </PageSection>
      <PageSection id="promise" title={t("promiseTitle")}>
        <ol className="grid gap-3 sm:grid-cols-3">
          {promises.map(({ q, body, Icon }) => (
            <li key={q} className="flex flex-col gap-3 rounded-card border border-border p-4">
              <span className="flex size-9 items-center justify-center rounded-full bg-lime text-ink">
                <Icon aria-hidden className="size-5" />
              </span>
              <h3 className="font-semibold">{t(q)}</h3>
              <p className="text-sm text-muted-foreground">{t(body)}</p>
            </li>
          ))}
        </ol>
      </PageSection>
      <PageSection id="city" title={t("cityTitle")}>
        <p className="flex gap-2 text-muted-foreground">
          <MapPin aria-hidden className="mt-1 size-4 shrink-0" />
          {t("cityBody")}
        </p>
      </PageSection>
    </StaticPage>
  );
}
