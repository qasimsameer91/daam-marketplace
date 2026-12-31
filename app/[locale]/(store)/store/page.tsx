import { ChevronRight } from "lucide-react";
import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { pageMetadata } from "@/lib/seo/metadata";

import { CatalogImage } from "@/components/daam/catalog-image";
import { DaamStore, type StorePhone } from "@/components/daam/daam-store";
import { StoreHome } from "@/components/landing/store-home";
import { StoreMotionTile } from "@/components/landing/store-motion-tile";
import { getLandingProps } from "@/lib/landing/data";
import { Link } from "@/lib/i18n/navigation";
import { formatPKR } from "@/lib/domain/pricing";
import { brands, daamListings } from "@/lib/mock/marketplace";
import { cardSpecsFor } from "@/lib/store/card-specs";
import { cardImage } from "@/lib/store/card-image";
import { getTrendingSlugs } from "@/lib/store/trending";
import { storeCounts } from "@/lib/store/store-counts";
import { storeFacets } from "@/lib/store/facets";
import { activeFilterCount, parseFilters, parseSort } from "@/lib/store/filters";

export async function generateMetadata({
  searchParams,
}: PageProps<"/[locale]/store">): Promise<Metadata> {
  const [locale, t, sp] = await Promise.all([
    getLocale(),
    getTranslations("DaamStore"),
    searchParams,
  ]);
  const faceted = Object.keys(sp ?? {}).length > 0;
  return pageMetadata({
    locale,
    path: "/store",
    title: `${t("storeName")} · ${t("title")} | Pakfon`,
    description:
      locale === "ur"
        ? "پاکفون اسٹور: پاکستان میں نئے سیل بند موبائل، پی ٹی اے منظور شدہ، روپے میں قیمت کے ساتھ۔"
        : "Pakfon Store: new sealed mobiles in Pakistan, PTA approved, with prices in Rs.",
    noindex: faceted,
  });
}

export default async function StoreHomePage({ searchParams }: PageProps<"/[locale]/store">) {
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.slice(0, 80) : "";
  const brandParam = typeof sp.brand === "string" ? sp.brand : "all";
  const brand = brands.some((b) => b.slug === brandParam) ? brandParam : "all";
  const sort = parseSort(sp);
  const filtering = activeFilterCount(parseFilters(sp)) > 0;
  const [t, trending] = await Promise.all([getTranslations("DaamStore"), getTrendingSlugs()]);

  const phones: StorePhone[] = daamListings.map((l) => ({
    id: l.id,
    slug: l.slug,
    href: l.href,
    name: l.modelName,
    price: l.pricePkr,
    priceLabel: l.comingSoon && l.pricePkr === 0 ? t("priceSoon") : formatPKR(l.pricePkr),
    brand: l.brand,
    available: !l.unavailable,
    comingSoon: l.comingSoon === true,
    image: cardImage(l.imageUrl),
    image2: l.gallery?.[1] ?? null,
    specs: cardSpecsFor(l.modelName),
    facets: storeFacets(l.modelName),
  }));
  const { inStock } = storeCounts(phones);

  const TILE = "https://daam-photos.qzm-daam.workers.dev/landing-3d/store/";
  const tiles: {
    href: string;
    image?: string;
    art?: "budget" | "finder";
    title: string;
    sub: string;
    cta: string;
  }[] = [
    {
      href: "/store?sort=high",
      image: `${TILE}store-new.png`,
      title: t("tileTopTitle"),
      sub: t("tileTopSub"),
      cta: t("tileShop"),
    },
    {
      href: "/store?sort=low",
      art: "budget",
      title: t("tileBudgetTitle"),
      sub: t("tileBudgetSub"),
      cta: t("tileShop"),
    },
    {
      href: "/phone-doctor",
      art: "finder",
      title: t("tileFinderTitle"),
      sub: t("tileFinderSub"),
      cta: t("tileAsk"),
    },
  ];

  const catalog = (
    <DaamStore
      key={`${q}|${brand}|${sort}`}
      phones={phones}
      brands={brands}
      trending={trending}
      initialQuery={q}
      focusSearch={sp.focus === "search"}
    />
  );

  // Searching, a brand, a filter or a sort: straight to the phones, in the same Apple-style frame.
  if (q !== "" || brand !== "all" || sort !== "default" || filtering) {
    return (
      <div className="ap ap-store">
        <main className="ap-wrap ap-store-list">
          <h1 className="ap-store-title">{t("storeName")}</h1>
          <p className="ap-store-count">{t("inStockCount", { count: inStock })}</p>
          <div className="ap-catalog">{catalog}</div>
        </main>
      </div>
    );
  }

  // Store home: hero, brands, tiles and the catalogue first; picture sections load under it.
  const { phones: featured, brands: brandTiles } = getLandingProps();
  return (
    <StoreHome phones={featured} brands={brandTiles}>
      {/* STORE TILES: one door each. Best prices and Which phone? get cut-out phones that rise
          in as the tile scrolls into view (store-motion-tile.tsx). */}
      <section className="ap-wrap ap-tiles-sec ap-store-tiles" aria-labelledby="ap-tiles-title">
        <h2 id="ap-tiles-title" className="ap-h2 ap-rise">
          {t("tilesTitle")}
        </h2>
        <ul className="ap-tiles ap-stagger">
          {tiles.map((tile) => (
            <li key={tile.href}>
              <Link href={tile.href} prefetch={false} className="ap-tile">
                {tile.art ? (
                  <StoreMotionTile kind={tile.art} />
                ) : (
                  <CatalogImage
                    src={tile.image ?? ""}
                    alt=""
                    fill
                    sizes="(min-width: 760px) 33vw, 100vw"
                    className="ap-tile-img object-cover"
                  />
                )}
                <span className="ap-tile-copy">
                  <span className="ap-tile-h">{tile.title}</span>
                  <span className="ap-tile-p">{tile.sub}</span>
                  <span className="ap-link">
                    {tile.cta}
                    <ChevronRight aria-hidden className="ap-chev rtl:rotate-180" />
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* EVERY PHONE: the full store, search, sort, cart and all. */}
      <section id="all-phones" className="ap-band ap-catalog-sec" aria-labelledby="ap-all-title">
        <div className="ap-wrap">
          <div className="ap-row-head">
            <h2 id="ap-all-title" className="ap-h2 ap-rise">
              {t("allTitle")}
            </h2>
            <p className="ap-store-count">{t("inStockCount", { count: inStock })}</p>
          </div>
          <div className="ap-catalog">{catalog}</div>
        </div>
      </section>
    </StoreHome>
  );
}
