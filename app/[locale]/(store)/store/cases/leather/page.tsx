import type { Metadata } from "next";
import { Suspense } from "react";
import { getTranslations } from "next-intl/server";
import { LeatherGrid, type LeatherGridItem } from "@/components/store/leather-grid";
import { LeatherHome } from "@/components/store/leather-home";
import { StoreCardSkeleton } from "@/components/store/store-card-skeleton";
import { formatPKR } from "@/lib/domain/pricing";
import { cardImage } from "@/lib/store/card-image";
import {
  LEATHER_BRAND_ORDER,
  LEATHER_PILL_FACETS,
  LEATHER_PRICE_TIERS,
  LEATHER_STYLE_ORDER,
  LEATHER_TYPE_ORDER,
  colourKey,
  leatherAvailable,
  leatherColours,
  leatherFacets,
  leatherHref,
  leatherImages,
  leatherModelGroups,
  leatherPriceRange,
  listLeatherCases,
} from "@/lib/store/leather-cases";
import { buildFacetGroups } from "@/lib/store/section-filters";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("LeatherCases");
  return { title: `${t("title")} | Daam Store`, description: t("metaDesc") };
}

export default async function LeatherCasesPage() {
  const t = await getTranslations("LeatherCases");
  const cases = listLeatherCases();

  const items: LeatherGridItem[] = cases.map((c) => {
    const { min, max } = leatherPriceRange(c);
    const photos = leatherImages(c.slug);
    return {
      id: `leather-${c.slug}`,
      slug: c.slug,
      style: c.style,
      href: leatherHref(c.slug),
      name: c.name,
      price: min,
      priceLabel: min === max ? formatPKR(min) : t("fromPrice", { price: formatPKR(min) }),
      available: leatherAvailable(c),
      comingSoon: false,
      image: cardImage(photos?.hero),
      image2: photos?.gallery[1] ?? null,
      specs: [
        t(`opt.style.${c.style}`),
        t(`opt.leather.${c.leather}`),
        t("fitsCount", { count: c.fits.length }),
      ],
      facets: leatherFacets(c),
      prices: Object.fromEntries(c.fits.map((f) => [f.key, f.price])),
    };
  });

  const allFits = cases.flatMap((c) => c.fits);
  const modelGroups = leatherModelGroups(allFits);
  const colourOrder = [
    ...new Set(cases.flatMap((c) => leatherColours(c)).map((col) => colourKey(col))),
  ];
  const colourNames = Object.fromEntries(
    cases.flatMap((c) => leatherColours(c)).map((col) => [colourKey(col), col]),
  );
  const groups = buildFacetGroups(
    items,
    ["model", ...LEATHER_PILL_FACETS],
    { colour: colourNames },
    {
      brand: [...LEATHER_BRAND_ORDER],
      style: [...LEATHER_STYLE_ORDER],
      leather: [...LEATHER_TYPE_ORDER],
      tier: LEATHER_PRICE_TIERS.map(String),
      colour: colourOrder,
    },
  );

  const brands = modelGroups.map((g) => ({ brand: g.brand, models: g.models.length }));
  const styles = LEATHER_STYLE_ORDER.map((style) => ({
    style,
    count: cases.filter((c) => c.style === style).length,
  })).filter((s) => s.count > 0);
  const inStock = items.filter((i) => i.available);
  const lowest = inStock.reduce<number | null>(
    (m, i) => (m === null || i.price < m ? i.price : m),
    null,
  );

  return (
    <LeatherHome
      brands={brands}
      styles={styles}
      caseCount={cases.length}
      modelCount={new Set(allFits.map((f) => f.key)).size}
      fromPrice={lowest === null ? null : formatPKR(lowest)}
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
        <LeatherGrid
          items={items}
          groups={groups}
          modelGroups={modelGroups}
          title={t("allTitle")}
        />
      </Suspense>
      <p className="ap-store-count">{t("photoSoon")}</p>
    </LeatherHome>
  );
}
