import { Lock, Info } from "lucide-react";
import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { PhoneDoctor } from "@/components/phone-doctor/phone-doctor";
import { PhoneFinder } from "@/components/phone-doctor/phone-finder";
import { Link } from "@/lib/i18n/navigation";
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
  return { title: `${t("metaTitle")} | Daam`, description: t("metaDescription") };
}

/**
 * Phone Doctor. Tab "find" (default): which phone to buy for a budget, from the Daam Store.
 * Tab "worth": a rough value ESTIMATE for the owner's own phone. Never an offer from Daam.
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
    <main className="mx-auto w-full max-w-6xl px-5 py-8 md:px-8 md:py-12">
      <DoctorTabs active="worth" />
      <header className="mb-8 flex flex-col gap-4 border-b border-border pb-8">
        <p className="text-[0.7rem] font-bold tracking-[0.18em] text-clay-ink uppercase">
          {t("eyebrow")}
        </p>
        <h1 className="font-display text-[clamp(2.2rem,4.4vw,3.7rem)] leading-tight font-extrabold tracking-[-0.04em] rtl:leading-[1.8]">
          {t("title")}
        </h1>
        <p className="max-w-2xl text-lg text-muted-foreground">{t("intro")}</p>
        <p className="flex items-center gap-2 self-start border border-border bg-lime px-3 py-1.5 text-sm font-semibold text-ink">
          <Info aria-hidden className="size-4 shrink-0" />
          {t("estimateBadge")}
        </p>
      </header>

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
  );
}

async function DoctorTabs({ active }: { active: "find" | "worth" }) {
  const t = await getTranslations("PhoneFinder");
  const tabs = [
    { id: "find", href: "/phone-doctor", label: t("tabFind") },
    { id: "worth", href: "/phone-doctor?tab=worth", label: t("tabWorth") },
  ] as const;
  return (
    <nav aria-label={t("eyebrow")} className="mb-6 flex flex-wrap gap-2">
      {tabs.map((tab) => (
        <Link
          key={tab.id}
          href={tab.href}
          prefetch={false}
          aria-current={tab.id === active ? "page" : undefined}
          className="border border-border px-4 py-2 text-sm font-bold aria-[current=page]:bg-ink aria-[current=page]:text-lime"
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
    <main className="mx-auto w-full max-w-4xl px-5 py-8 md:px-8 md:py-12">
      <DoctorTabs active="find" />
      <header className="mb-8 flex flex-col gap-4 border-b border-border pb-8">
        <p className="text-[0.7rem] font-bold tracking-[0.18em] text-clay-ink uppercase">
          {t("eyebrow")}
        </p>
        <h1 className="font-display text-[clamp(2.2rem,4.4vw,3.7rem)] leading-tight font-extrabold tracking-[-0.04em] rtl:leading-[1.8]">
          {t("title")}
        </h1>
        <p className="max-w-2xl text-lg text-muted-foreground">{t("intro")}</p>
      </header>
      <PhoneFinder brands={brands} />
    </main>
  );
}
