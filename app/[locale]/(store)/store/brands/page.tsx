import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { pageMetadata } from "@/lib/seo/metadata";

import { CatalogImage } from "@/components/daam/catalog-image";
import { Link } from "@/lib/i18n/navigation";
import { brandTileImage } from "@/lib/landing/data";
import { brands, daamListings } from "@/lib/mock/marketplace";
import { storeReveal } from "@/lib/store/motion";

export async function generateMetadata(): Promise<Metadata> {
  const [locale, t] = await Promise.all([getLocale(), getTranslations("DaamStore")]);
  return pageMetadata({
    locale,
    path: "/store/brands",
    title: `${t("brandsTitle")} | ${t("storeName")}`,
  });
}

/**
 * Store "Brands" tab: every brand with stock and its phone count, on Muse's brand tiles (the
 * same tiles as the marketplace's brands page). Brands without a tile fall back to a stock photo.
 */
export default async function StoreBrandsPage() {
  const t = await getTranslations("DaamStore");
  const tiles = brands
    .map((b) => {
      const stock = daamListings.filter((l) => l.brand === b.slug && !l.unavailable);
      const cover = stock.find((l) => l.imageUrl)?.imageUrl ?? null;
      return { ...b, count: stock.length, cover };
    })
    .filter((b) => b.count > 0)
    .sort((a, b) => b.count - a.count);

  return (
    <div className="ap ap-store ap-store-brands">
      <main className="ap-wrap ap-store-list">
        <h1 className="ap-store-title">{t("brandsTitle")}</h1>
        {tiles.length === 0 ? (
          <p className="ap-store-count">{t("noResults")}</p>
        ) : (
          <ul className="ap-brand-list ap-brand-page">
            {tiles.map((b, i) => {
              const reveal = storeReveal(i);
              const image = brandTileImage(b.slug) ?? b.cover;
              return (
                <li key={b.slug} style={reveal.style} className={reveal.className}>
                  <Link
                    href={`/store?brand=${b.slug}`}
                    prefetch={false}
                    className="ap-brand ap-brand-tile outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <span className="ap-brand-img">
                      {image ? (
                        <CatalogImage
                          src={image}
                          alt={`${b.name} mobile price in Pakistan`}
                          fill
                          loading="lazy"
                          sizes="120px"
                          className="object-contain"
                        />
                      ) : (
                        <span className="ap-brand-mark" aria-hidden>
                          {b.name.charAt(0)}
                        </span>
                      )}
                    </span>
                    <span>{b.name}</span>
                    <span className="ap-brand-meta">{t("brandCount", { count: b.count })}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </main>
    </div>
  );
}
