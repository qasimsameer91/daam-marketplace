import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { PartsBrowse, type PartsBrowseItem } from "@/components/marketplace/parts-browse";
import { PartsBrowseSkeleton } from "@/components/marketplace/parts-browse-skeleton";
import { browseStagger } from "@/lib/browse/motion";
import { partSpecLabel, partTitle } from "@/lib/domain/part-listing";
import { isPartListingsOn } from "@/lib/flags/part-listings";
import { demoPartListings } from "@/lib/mock/part-listings";

export async function generateMetadata(): Promise<Metadata> {
  if (!isPartListingsOn()) return {};
  const t = await getTranslations("PartSell.browse");
  // Sample data only until real part listings exist: keep it out of search engines.
  return { title: `${t("metaTitle")} | Pakfon`, robots: { index: false } };
}

/**
 * /parts: people's own PC parts on the marketplace (behind NEXT_PUBLIC_PART_LISTINGS; a 404 when
 * off). /phones stays phones only. Sample rows until the `part_listings` table is live.
 */
export default async function PartsPage() {
  if (!isPartListingsOn()) notFound();
  const t = await getTranslations("PartSell.browse");
  const items: PartsBrowseItem[] = demoPartListings.map((p) => ({
    id: p.id,
    category: p.category,
    title: partTitle(p.brand, p.model),
    specLabel: partSpecLabel(p),
    condition: p.condition,
    pricePkr: p.pricePkr,
    citySlug: p.citySlug,
    publishedAt: p.publishedAt,
    usedForMining: p.usedForMining,
    warrantyMonths: p.warrantyMonths,
    hasDeadPixels: p.hasDeadPixels,
    isDemo: p.isDemo,
  }));

  return (
    <main className="ap ap-browse mx-auto w-full max-w-[1440px] px-5 py-7 md:px-8 md:py-9 lg:px-10">
      <h1 style={browseStagger(0)} className="browse-in ap-store-title rtl:leading-[1.3]">
        {t("title")} <span className="text-muted-foreground">{t("grey")}</span>
      </h1>
      <p style={browseStagger(1)} className="browse-in ap-store-count mb-3">
        {t("sub")}
      </p>
      <p role="note" className="mb-8 text-xs text-muted-foreground">
        {t("demo")}
      </p>
      <Suspense fallback={<PartsBrowseSkeleton label={t("loading")} />}>
        <PartsBrowse items={items} />
      </Suspense>
    </main>
  );
}
