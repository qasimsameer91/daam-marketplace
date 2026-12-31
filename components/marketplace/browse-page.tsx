import { Suspense } from "react";
import { connection } from "next/server";
import { getLocale, getTranslations } from "next-intl/server";
import { BrowseClient, type BrowseScope } from "./browse-client";
import { ListingCardSkeleton } from "@/components/daam/listing-card-skeleton";
import { getCatalog } from "@/lib/data/catalog";
import { getSeedBrowseCatalog } from "@/lib/catalog/seed-catalog";
import { browseStagger } from "@/lib/browse/motion";
import { getRealListings, realListingsConfigured } from "@/lib/data/public-listings";

async function BrowseResults({
  scope,
  centerSearch,
}: {
  scope: BrowseScope;
  centerSearch?: boolean;
}) {
  // Render URL-dependent results on the server for the incoming request. A static
  // useSearchParams boundary otherwise sends only skeletons until hydration.
  await connection();
  // Supabase catalog when configured; otherwise the full seed catalog so every brand's
  // whole model line shows in the filters (not just models that have a mock listing).
  const [catalog, locale] = await Promise.all([
    getCatalog().then((c) => c ?? getSeedBrowseCatalog()),
    getLocale(),
  ]);
  // Real approved listings (anon read, RLS) rank first; the samples stay, labelled "Sample".
  const real = await getRealListings(locale);
  return (
    <BrowseClient
      scope={scope}
      catalog={catalog}
      centerSearch={centerSearch}
      realListings={real.listings}
      realFailed={real.failed}
      live={realListingsConfigured()}
    />
  );
}

export async function BrowsePage({
  title,
  scope = {},
  searchFirst = false,
}: {
  title?: string;
  scope?: BrowseScope;
  /** Search tab: hide the big heading and centre the search bar. */
  searchFirst?: boolean;
}) {
  const r = await getTranslations("Redesign");
  return (
    <main className="ap ap-browse mx-auto w-full max-w-[1440px] px-5 py-7 md:px-8 md:py-9 lg:px-10">
      {searchFirst ? (
        // Keep an accessible page title but hide it visually on the search-first tab.
        <h1 className="sr-only">{title ?? r("browseTitle")}</h1>
      ) : (
        <>
          <h1 style={browseStagger(0)} className="browse-in ap-store-title rtl:leading-[1.3]">
            {title ?? r("browseTitle")}
          </h1>
          <p style={browseStagger(1)} className="browse-in ap-store-count mb-8">
            {r("browseBody")}
          </p>
        </>
      )}
      <Suspense
        fallback={
          <div className="grid grid-cols-2 gap-4">
            {[1, 2, 3, 4].map((n) => (
              <ListingCardSkeleton key={n} />
            ))}
          </div>
        }
      >
        <BrowseResults scope={scope} centerSearch={searchFirst} />
      </Suspense>
    </main>
  );
}
