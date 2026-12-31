import type { Metadata } from "next";
import { ChevronRight, Search } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { VerifiedBadge } from "@/components/daam/verified-badge";
import { StarRating } from "@/components/listing/star-rating";
import { listingsByShop } from "@/lib/mock/marketplace";
import { shops } from "@/lib/mock/people";
import { Link } from "@/lib/i18n/navigation";
import { ApShell } from "@/components/landing/ap-shell";
import { stripArrow } from "@/components/marketplace/strip-arrow";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Shops");
  return { title: `${t("title")} | Pakfon` };
}

/** Storefront tile tints (spec palette). */
const TILE_BG = ["#5a1f36", "#223042", "#2f5130", "#1f3a5a", "#2b2b33", "#3a2740"];

export default async function ShopsDirectoryPage() {
  const [t, m, listing] = await Promise.all([
    getTranslations("Shops"),
    getTranslations("Market"),
    getTranslations("Listing"),
  ]);
  const ordered = [...shops].sort(
    (a, b) => Number(b.tier !== "none") - Number(a.tier !== "none") || b.ratingAvg - a.ratingAvg,
  );

  return (
    <ApShell className="ap-shops">
      <main className="ap-wrap ap-store-list">
        <h1 className="ap-store-title ap-rise rtl:leading-[1.3]">{t("title")}</h1>
        <p className="ap-store-count ap-rise max-w-[720px]">{t("intro")}</p>

        {/* SEARCH */}
        <form className="ap-search">
          <div className="ap-search-field">
            <Search aria-hidden className="size-[18px] shrink-0 text-[#86868b]" strokeWidth={2} />
            <input
              placeholder={t("searchPlaceholder")}
              aria-label={t("searchPlaceholder")}
              className="w-full border-none bg-transparent py-[14px] text-[17px] text-ink outline-none"
            />
          </div>
          <Link href="/shops" className="ap-btn ap-btn-lime whitespace-nowrap">
            {t("searchShops")}
          </Link>
        </form>

        <div className="ap-row-head mt-14">
          <h2 className="ap-sub-h">{t("localShops")}</h2>
          <span className="text-[15px] text-[#6e6e73]">
            {t("shopsFound", { count: ordered.length })}
          </span>
        </div>

        <div className="ap-shop-grid ap-stagger">
          {ordered.map((shop, i) => {
            const stock = listingsByShop(shop.slug).length;
            return (
              <div key={shop.slug} className="ap-shop-card group">
                <div
                  className="ap-shop-tile flex h-[140px] shrink-0 basis-[150px] items-center justify-center p-2 text-center"
                  style={{ background: TILE_BG[i % TILE_BG.length] }}
                >
                  <span className="text-base leading-tight font-semibold text-white">
                    {shop.name}
                  </span>
                </div>
                <div className="flex min-w-0 flex-1 flex-col">
                  <div className="text-[21px] font-semibold tracking-[-0.02em]">{shop.name}</div>
                  <div className="mt-[3px] text-[13.5px] text-[#6e6e73]">
                    ◉ {m(`cities.${shop.citySlug as "lahore"}`)}
                  </div>
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    {shop.tier !== "none" ? (
                      <VerifiedBadge kind={shop.tier === "trusted" ? "trusted" : "shop"} />
                    ) : null}
                    {shop.ratingCount > 0 ? (
                      <span className="inline-flex items-center gap-1.5 text-xs text-slate">
                        <StarRating rating={shop.ratingAvg} />
                        {listing("reviewsCount", { count: shop.ratingCount })}
                      </span>
                    ) : null}
                  </div>
                  <p className="mt-2 flex-1 text-sm text-[#6e6e73]">
                    {t("inStock", { count: stock })}
                  </p>
                  <Link
                    href={`/shop/${shop.slug}`}
                    className="ap-btn ap-btn-sm ap-btn-lime mt-[10px] self-start"
                  >
                    {stripArrow(t("viewShop"))}
                    <ChevronRight aria-hidden className="ap-chev rtl:rotate-180" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </main>
    </ApShell>
  );
}
