import { Lock, Info } from "lucide-react";
import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { PhoneDoctor } from "@/components/phone-doctor/phone-doctor";
import { getSeedContentBlocks } from "@/lib/content/seed-content-blocks";
import { isAppLocale } from "@/lib/i18n/routing";
import { getDoctorCatalog } from "@/lib/phone-doctor/catalog";
import { isAiCheckEnabled } from "@/lib/phone-doctor/grader";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("PhoneDoctor");
  return { title: `${t("metaTitle")} | Daam`, description: t("metaDescription") };
}

/** Phone Doctor: a rough value ESTIMATE for the owner's own phone. Never an offer from Daam. */
export default async function PhoneDoctorPage() {
  const locale = await getLocale();
  const [t, catalog, blocks] = await Promise.all([
    getTranslations("PhoneDoctor"),
    getDoctorCatalog(),
    getSeedContentBlocks(isAppLocale(locale) ? locale : "en"),
  ]);
  const aiEnabled = isAiCheckEnabled();

  return (
    <main className="mx-auto w-full max-w-6xl px-5 py-8 md:px-8 md:py-12">
      <header className="mb-8 flex flex-col gap-4 border-b-2 border-ink pb-8">
        <p className="text-[0.7rem] font-bold tracking-[0.18em] text-clay-ink uppercase">
          {t("eyebrow")}
        </p>
        <h1 className="font-display text-[clamp(2.2rem,4.4vw,3.7rem)] leading-tight font-extrabold tracking-[-0.04em] rtl:leading-[1.8]">
          {t("title")}
        </h1>
        <p className="max-w-2xl text-lg text-muted-foreground">{t("intro")}</p>
        <p className="flex items-center gap-2 self-start border-2 border-ink bg-lime px-3 py-1.5 text-sm font-semibold text-ink">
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
        <aside className="flex flex-col gap-2 rounded-card border-2 border-border bg-sand p-5 text-ink lg:sticky lg:top-28">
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
