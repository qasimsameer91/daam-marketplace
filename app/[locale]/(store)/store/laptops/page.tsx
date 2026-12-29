import { Laptop } from "lucide-react";
import type { Metadata } from "next";
import { Suspense } from "react";
import { getTranslations } from "next-intl/server";
import { StoreCardSkeleton } from "@/components/store/store-card-skeleton";
import { SectionGrid, type SectionGridItem } from "@/components/store/section-grid";
import { formatPKR } from "@/lib/domain/pricing";
import { DAAM_LAPTOPS } from "@/lib/mock/daam-laptops";
import {
  LAPTOP_FACET_ORDER,
  laptopCardSpecs,
  laptopFacets,
  laptopOptionLabels,
} from "@/lib/store/section-facets";
import { buildFacetGroups } from "@/lib/store/section-filters";
import { BRAND_NAMES, laptopHref, listLaptops } from "@/lib/store/laptops";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("StoreLaptops");
  return { title: `${t("title")} | Daam Store`, description: t("intro") };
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
    image: null,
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
  const inStock = items.filter((i) => i.available).length;

  return (
    <main className="mx-auto w-full max-w-[1440px] px-5 py-8 md:px-8 lg:px-10">
      <h1 className="font-display text-[clamp(28px,3.6vw,46px)] font-extrabold tracking-[-1px]">
        {t("title")}
      </h1>
      <p className="mt-2 max-w-[640px] text-[15px] text-muted-foreground">{t("intro")}</p>
      <p className="mt-2 font-mono text-[13px] font-bold">
        {t("inStockCount", { count: inStock })}
      </p>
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
      <p className="mt-6 text-[12px] text-muted-foreground">{t("photoSoon")}</p>
    </main>
  );
}
