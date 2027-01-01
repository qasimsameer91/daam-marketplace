import { pageMetadata } from "@/lib/seo/metadata";
import { Lock, Info } from "lucide-react";
import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { PhoneDoctor } from "@/components/phone-doctor/phone-doctor";
import { PhoneFinder } from "@/components/phone-doctor/phone-finder";
import { Link } from "@/lib/i18n/navigation";
import { ApDarkHero } from "@/components/landing/ap-dark-hero";
import { ApShell } from "@/components/landing/ap-shell";
import { RENDER_BASE } from "@/lib/landing/data";
import { getFinderBrands } from "@/lib/phone-doctor/finder-catalog";
import { getSeedContentBlocks } from "@/lib/content/seed-content-blocks";
import { isAppLocale } from "@/lib/i18n/routing";
import { getDoctorCatalog } from "@/lib/phone-doctor/catalog";
import { isAiCheckEnabled } from "@/lib/phone-doctor/grader";

type PageProps = { searchParams: Promise<{ tab?: string | string[] }> };

async function readTab(searchParams: PageProps["searchParams"]): Promise<"find" | "worth"> {
  const { tab } = await searchParams;
  return tab === "worth" ? "worth" : "find";
}

export async function generateMetadata({ searchParams }: PageProps): Promise<Metadata> {
  const ns = (await readTab(searchParams)) === "worth" ? "PhoneDoctor" : "PhoneFinder";
  const t = await getTranslations(ns);
  return pageMetadata({
    locale: await getLocale(),
    path: "/phone-doctor",
    title: `${t("metaTitle")} | Pakfon`,
    description: t("metaDescription"),
  });
}

/**
 * Phone Doctor. Tab "find" (default): which phone to buy for a budget, from the Pakfon Store.
 * Tab "worth": a rough value ESTIMATE for the owner's own phone. Never an offer from Pakfon.
 */
export default async function PhoneDoctorPage({ searchParams }: PageProps) {
  const tab = await readTab(searchParams);
  if (tab === "find") return <FinderView />;
  const locale = await getLocale();
  const [t, catalog, blocks] = await Promise.all([
    getTranslations("PhoneDoctor"),
    getDoctorCatalog(),
    getSeedContentBlocks(isAppLocale(locale) ? locale : "en"),
  ]);
  const aiEnabled = isAiCheckEnabled();

  return (
    <ApShell className="ap-inner">
      <ApDarkHero
        eyebrow={t("eyebrow")}
        title={t("title")}
        sub={t("intro")}
        image={`${RENDER_BASE}iphone-17-pro-max/back-3q-v2.png`}
      >
        <p className="ap-dark-pill mk-dark-pill inline-flex w-fit max-w-full items-center gap-2 px-3 py-1.5 text-sm font-semibold text-ink">
          <Info aria-hidden className="size-4 shrink-0" />
          {t("estimateBadge")}
        </p>
      </ApDarkHero>
      <main className="ap-wrap ap-inner-main">
        <DoctorTabs active="worth" />

        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
          <PhoneDoctor
            catalog={catalog}
            aiEnabled={aiEnabled}
            cpidCopy={blocks.get("cpid.banner") ?? ""}
          />
          <aside className="flex flex-col gap-2 rounded-card border border-border bg-sand p-5 text-ink lg:sticky lg:top-28">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold">
              <Lock aria-hidden className="size-4 shrink-0" />
              {t("privacyTitle")}
            </h2>
            <p className="text-sm leading-relaxed text-body">
              {aiEnabled ? t("privacyBody") : t("privacyBodyOff")}
            </p>
          </aside>
        </div>
      </main>
    </ApShell>
  );
}

async function DoctorTabs({ active }: { active: "find" | "worth" }) {
  const t = await getTranslations("PhoneFinder");
  const tabs = [
    { id: "find", href: "/phone-doctor", label: t("tabFind") },
    { id: "worth", href: "/phone-doctor?tab=worth", label: t("tabWorth") },
  ] as const;
  return (
    <nav aria-label={t("eyebrow")} className="ap-segs">
      {tabs.map((tab) => (
        <Link
          key={tab.id}
          href={tab.href}
          prefetch={false}
          aria-current={tab.id === active ? "page" : undefined}
          className="ap-seg"
        >
          {tab.label}
        </Link>
      ))}
    </nav>
  );
}

async function FinderView() {
  const t = await getTranslations("PhoneFinder");
  const brands = getFinderBrands();
  return (
    <ApShell className="ap-inner">
      <ApDarkHero
        eyebrow={t("eyebrow")}
        title={t("title")}
        sub={t("intro")}
        image={`${RENDER_BASE}galaxy-s24-ultra/back-3q-v2.png`}
      />
      <main className="ap-wrap ap-inner-main">
        <DoctorTabs active="find" />
        <div className="ap-finder">
          <PhoneFinder brands={brands} />
        </div>
      </main>
    </ApShell>
  );
}
