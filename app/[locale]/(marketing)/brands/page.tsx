import { getTranslations } from "next-intl/server";
import { brands, listings } from "@/lib/mock/marketplace";
import { BrandTile } from "@/components/daam/brand-tile";
import { getCatalog } from "@/lib/data/catalog";
import { brandsWithListings } from "@/lib/domain/brand-counts";
import { EmptyState } from "@/components/daam/empty-state";
import { Smartphone } from "lucide-react";
import { browseReveal, browseStagger } from "@/lib/browse/motion";
export default async function Page() {
  const t = await getTranslations("Market");
  const brandT = await getTranslations("Brands");
  const catalog = await getCatalog();
  const shown = brandsWithListings(listings, catalog?.brands ?? brands);
  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-10 md:px-6 lg:px-8">
      <h1 style={browseStagger(0)} className="browse-in mb-3 text-4xl font-semibold">
        {t("allBrands")}
      </h1>
      <p style={browseStagger(1)} className="browse-in mb-8 text-sm text-muted-foreground">
        {t("demo")}
      </p>
      {shown.length === 0 ? (
        <EmptyState
          icon={Smartphone}
          title={brandT("empty.title")}
          description={brandT("empty.body")}
        />
      ) : null}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-6">
        {shown.map(({ brand: b, count }, index) => {
          const key = `taglines.${b.slug}` as "taglines.apple";
          // Tiles cascade in after the heading (offset 2), the rest rise in on scroll.
          const reveal = browseReveal(index + 2, 6);
          return (
            <BrandTile
              className={reveal.className}
              style={reveal.style}
              key={b.slug}
              name={b.name}
              href={`/phones/${b.slug}`}
              count={count}
              tagline={brandT.has(key) ? brandT(key) : undefined}
            />
          );
        })}
      </div>
    </main>
  );
}
