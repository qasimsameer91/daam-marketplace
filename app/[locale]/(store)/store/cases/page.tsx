import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { CaseStudio, type CaseModel } from "@/components/store/case-studio";
import { daamListings } from "@/lib/mock/marketplace";
import { DAAM_STORE_SPECS } from "@/lib/mock/daam-store-specs";
import { caseShape } from "@/lib/store/case-shape";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("CaseStudio");
  return { title: `${t("title")} | Daam Store`, description: t("intro") };
}

export default async function CustomCasesPage({
  searchParams,
}: PageProps<"/[locale]/store/cases">) {
  const sp = await searchParams;
  const t = await getTranslations("CaseStudio");
  const models: CaseModel[] = [...daamListings]
    .sort((a, b) => Number(Boolean(a.unavailable)) - Number(Boolean(b.unavailable)))
    .map((l) => ({
      slug: l.slug,
      name: l.modelName,
      brand: l.brand,
      shape: caseShape(l.brand, DAAM_STORE_SPECS[l.modelName]),
    }));
  const initial = typeof sp.model === "string" ? sp.model : undefined;

  return (
    <main className="mx-auto w-full max-w-[1200px] px-5 py-8 md:px-8">
      <h1 className="font-display text-[clamp(28px,3.6vw,46px)] font-extrabold tracking-[-1px]">
        {t("title")}
      </h1>
      <p className="mt-2 mb-8 max-w-[640px] text-[15px] text-muted-foreground">{t("intro")}</p>
      <CaseStudio models={models} initialSlug={initial} />
    </main>
  );
}
