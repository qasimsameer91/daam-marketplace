import { pageMetadata } from "@/lib/seo/metadata";
import { Laptop } from "lucide-react";
import type { Metadata } from "next";
import { Suspense } from "react";
import { getTranslations, getLocale } from "next-intl/server";
import { LaptopsHome } from "@/components/store/laptops-home";
import { StoreCardSkeleton } from "@/components/store/store-card-skeleton";
import { SectionGrid, type SectionGridItem } from "@/components/store/section-grid";
import { formatPKR, formatPKRShort } from "@/lib/domain/pricing";
import { DAAM_LAPTOPS } from "@/lib/mock/daam-laptops";
import {
  LAPTOP_DOORS,
  countForQuery,
  featuredLaptops,
  laptopBrandCounts,
  laptopGridHref,
  shortLaptopName,
} from "@/lib/store/laptops-home";
import {
  LAPTOP_FACET_ORDER,
  laptopCardSpecs,
  laptopFacets,
  laptopGpuType,
  laptopOptionLabels,
} from "@/lib/store/section-facets";
import { SECTION_PRICE_BANDS, buildFacetGroups } from "@/lib/store/section-filters";
import { BRAND_NAMES, laptopHref, listLaptops } from "@/lib/store/laptops";
import { laptopGallery, laptopImage } from "@/lib/store/section-images";
import { cardImage } from "@/lib/store/card-image";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("StoreLaptops");
  return pageMetadata({
    locale: await getLocale(),
    path: "/store/laptops",
    title: `${t("seoTitle")} | Pakfon Store`,
    description: t("intro"),
  });
}

export default async function LaptopsPage() {
  const t = await getTranslations("StoreLaptops");
  const items: SectionGridItem[] = listLaptops("all", "default").map((l) => ({
    id: `laptop-${l.slug}`,
    href: laptopHref(l),
    name: l.name,
    price: l.price,
    priceLabel: formatPKR(l.price),
    available: l.available,
    comingSoon: false,
    image: cardImage(laptopImage(l.slug)),
    image2: laptopGallery(l.slug)[1] ?? null,
    specs: laptopCardSpecs(l),
    facets: laptopFacets(l),
  }));
  const labels = { ...laptopOptionLabels(DAAM_LAPTOPS), brand: BRAND_NAMES };
  const groups = buildFacetGroups(
    items,
    ["brand", "cpu", "ram", "storage", "screen", "gpu"],
    labels,
    LAPTOP_FACET_ORDER,
  );
  const inStockItems = items.filter((i) => i.available);
  const lowest = inStockItems.reduce<number | null>(
    (min, i) => (min === null || i.price < min ? i.price : min),
    null,
  );
  const topBand = SECTION_PRICE_BANDS.laptops.find((b) => b.id === "250-400");

  const featured = featuredLaptops(DAAM_LAPTOPS, BRAND_NAMES, 5, (slug) =>
    Boolean(laptopImage(slug)),
  ).map((l) => ({
    slug: l.slug,
    image: cardImage(laptopImage(l.slug)),
    href: laptopHref(l),
    short: shortLaptopName(l, BRAND_NAMES[l.brand] ?? l.brand),
    gaming: laptopGpuType(l.gpu) === "dedicated",
  }));
  const doors = LAPTOP_DOORS.map((d) => ({
    id: d.id,
    href: laptopGridHref(d.query),
    count: countForQuery(items, groups, d.query),
  }));

  return (
    <LaptopsHome
      featured={featured}
      brands={laptopBrandCounts(DAAM_LAPTOPS, BRAND_NAMES)}
      doors={doors}
      inStock={inStockItems.length}
      fromPrice={lowest === null ? null : formatPKRShort(lowest)}
      topPicksMax={formatPKRShort(topBand?.max ?? 400_000)}
    >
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
          kind="laptops"
          items={items}
          groups={groups}
          title={t("title")}
          placeholder={<Laptop aria-hidden className="size-14" strokeWidth={1.2} />}
        />
      </Suspense>
      <p className="ap-store-count">{t("photoSoon")}</p>
    </LaptopsHome>
  );
}
