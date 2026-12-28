import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { CatalogImage } from "@/components/daam/catalog-image";
import { Link } from "@/lib/i18n/navigation";
import { brands, daamListings } from "@/lib/mock/marketplace";
import { storeReveal } from "@/lib/store/motion";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("DaamStore");
  return { title: `${t("brandsTitle")} | ${t("storeName")}` };
}

/** Store "Brands" tab: every brand with stock, its phone count and a hero photo. */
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
    <main className="mx-auto w-full max-w-[1440px] px-5 py-8 md:px-8 lg:px-10">
      <h1 className="mb-6 font-display text-[clamp(28px,3.6vw,44px)] font-extrabold tracking-[-1px]">
        {t("brandsTitle")}
      </h1>
      {tiles.length === 0 ? (
        <p className="border border-border bg-white p-6 text-sm">{t("noResults")}</p>
      ) : (
        <ul className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
          {tiles.map((b, i) => {
            const reveal = storeReveal(i);
            return (
              <li key={b.slug} style={reveal.style} className={reveal.className}>
                <Link
                  href={`/store?brand=${b.slug}`}
                  prefetch={false}
                  className="store-lift group flex flex-col border border-border bg-white outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <div className="relative aspect-square overflow-hidden border-b border-border bg-sand">
                    {b.cover ? (
                      <CatalogImage
                        src={b.cover}
                        alt=""
                        fill
                        loading="lazy"
                        sizes="(min-width: 1024px) 20vw, (min-width: 768px) 33vw, 50vw"
                        className="store-photo object-cover"
                      />
                    ) : null}
                  </div>
                  <div className="flex items-center justify-between gap-2 p-3">
                    <span className="font-display text-[16px] font-extrabold">{b.name}</span>
                    <span className="font-mono text-[12px] font-bold">
                      {t("brandCount", { count: b.count })}
                    </span>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </main>
  );
}
