import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { pageMetadata } from "@/lib/seo/metadata";

import { Smartphone } from "lucide-react";
import { CatalogImage } from "@/components/daam/catalog-image";
import { EmptyState } from "@/components/daam/empty-state";
import { ApShell } from "@/components/landing/ap-shell";
import { getCatalog } from "@/lib/data/catalog";
import { brandsWithListings } from "@/lib/domain/brand-counts";
import { Link } from "@/lib/i18n/navigation";
import { brandTileImage } from "@/lib/landing/data";
import { brands, listings } from "@/lib/mock/marketplace";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return pageMetadata({
    locale,
    path: "/brands",
    title:
      locale === "ur"
        ? "پاکستان میں تمام موبائل برانڈز | پاکفون"
        : "All Mobile Brands in Pakistan | Pakfon",
  });
}

export default async function Page() {
  const t = await getTranslations("Market");
  const brandT = await getTranslations("Brands");
  const catalog = await getCatalog();
  const shown = brandsWithListings(listings, catalog?.brands ?? brands);
  return (
    <ApShell className="ap-store">
      <main className="ap-wrap ap-store-list">
        <h1 className="ap-store-title ap-rise">{t("allBrands")}</h1>
        <p className="ap-store-count ap-rise">{t("brandsIntro")}</p>
        {shown.length === 0 ? (
          <EmptyState
            icon={Smartphone}
            title={brandT("empty.title")}
            description={brandT("empty.body")}
          />
        ) : (
          <ul className="ap-brand-list ap-brand-page ap-stagger">
            {shown.map(({ brand: b, count }) => {
              const key = `taglines.${b.slug}` as "taglines.apple";
              const image = brandTileImage(b.slug);
              return (
                <li key={b.slug}>
                  <Link
                    href={`/phones/${b.slug}`}
                    prefetch={false}
                    className="ap-brand ap-brand-tile"
                  >
                    <span className="ap-brand-img">
                      {image ? (
                        <CatalogImage
                          src={image}
                          alt={`${b.name} mobile price in Pakistan`}
                          fill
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
                    <span className="ap-brand-meta">
                      {brandT.has(key) ? brandT(key) : null}
                      {count ? ` · ${count}` : null}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </main>
    </ApShell>
  );
}
