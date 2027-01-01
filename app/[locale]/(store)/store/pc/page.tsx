import { pageMetadata } from "@/lib/seo/metadata";
import type { Metadata } from "next";
import { Suspense } from "react";
import { getTranslations, getLocale } from "next-intl/server";
import { PcHome } from "@/components/store/pc-home";
import { PcHomeSwitcher } from "@/components/store/pc-home-switcher";
import { StoreCardSkeleton } from "@/components/store/store-card-skeleton";
import { PartIcon } from "@/components/store/part-icon";
import { SectionGrid, type SectionGridItem } from "@/components/store/section-grid";
import { formatPKR } from "@/lib/domain/pricing";
import { DAAM_PC_PARTS, type PartCategory } from "@/lib/mock/daam-pc-parts";
import {
  featuredParts,
  FIND_TILES,
  findTileCount,
  findTileHref,
  inStockCounts,
} from "@/lib/store/pc-home";
import { isPartCategory, listParts, partHref } from "@/lib/store/pc-parts";
import {
  PART_FACET_KEYS,
  PART_FACET_ORDER,
  partCardSpecs,
  partFacets,
  partOptionLabels,
} from "@/lib/store/section-facets";
import { buildFacetGroups } from "@/lib/store/section-filters";
import { partImage } from "@/lib/store/section-images";
import { cardImage } from "@/lib/store/card-image";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("StorePc");
  return pageMetadata({
    locale: await getLocale(),
    path: "/store/pc",
    title: `${t("seoTitle")} | Pakfon Store`,
    description: t("intro"),
  });
}

export default async function PcPartsPage({ searchParams }: PageProps<"/[locale]/store/pc">) {
  const sp = await searchParams;
  const [t, tHome] = await Promise.all([getTranslations("StorePc"), getTranslations("PcHome")]);
  const cat: PartCategory = isPartCategory(sp.cat) ? sp.cat : "gpu";
  const counts = inStockCounts(DAAM_PC_PARTS);
  const totalInStock = Object.values(counts).reduce((a, b) => a + b, 0);
  const list = listParts(cat, "all", "default");
  const items: SectionGridItem[] = list.map((p) => ({
    id: `pc-${p.slug}`,
    href: partHref(p),
    name: p.name,
    price: p.price,
    priceLabel: formatPKR(p.price),
    available: p.available,
    comingSoon: false,
    image: cardImage(partImage(p.slug)),
    specs: partCardSpecs(p),
    facets: partFacets(p),
  }));
  const groups = buildFacetGroups(
    items,
    PART_FACET_KEYS[cat],
    partOptionLabels(list),
    PART_FACET_ORDER,
  );
  const finds = FIND_TILES.map((tile) => ({
    ...tile,
    href: findTileHref(tile),
    count: findTileCount(DAAM_PC_PARTS, tile),
  })).filter((f) => f.count > 0);

  return (
    <PcHome featured={featuredParts(DAAM_PC_PARTS)} counts={counts} finds={finds}>
      {/* EVERY PART: category switcher, filters, grid and cart */}
      <section id="all-parts" className="ap-band ap-catalog-sec" aria-labelledby="pc-all-title">
        <div className="ap-wrap">
          <div className="ap-row-head">
            <h2 id="pc-all-title" className="ap-h2">
              {tHome("allTitle")}
            </h2>
            <p className="ap-store-count">{tHome("inStock", { count: totalInStock })}</p>
          </div>
          <PcHomeSwitcher active={cat} counts={counts} />
          <div className="ap-catalog">
            <Suspense
              fallback={
                <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-3 xl:grid-cols-4">
                  {Array.from({ length: 8 }, (_, i) => (
                    <StoreCardSkeleton key={i} />
                  ))}
                </div>
              }
            >
              <SectionGrid
                key={cat}
                kind="pc"
                items={items}
                groups={groups}
                title={t(`cats.${cat}`)}
                placeholder={<PartIcon category={cat} className="size-14" />}
              />
            </Suspense>
          </div>
          <p className="mt-6 text-[12px] text-muted-foreground">{t("photoSoon")}</p>
        </div>
      </section>
    </PcHome>
  );
}
