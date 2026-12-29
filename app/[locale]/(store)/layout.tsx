import { FloatingDoctor } from "@/components/daam/floating-doctor";
import { SectionStrip } from "@/components/daam/section-strip";
import { Suspense, type ReactNode } from "react";
import { Toaster } from "@/components/ui/sonner";
import { StoreComparePill } from "@/components/store/store-compare-pill";
import { StoreFooter, StoreMobileNav, StoreTopBar } from "@/components/store/store-shell";
import { brands, daamListings } from "@/lib/mock/marketplace";

/** Daam Store: its own header, menu and bottom bar — none of the marketplace chrome. */
export default function StoreLayout({ children }: { children: ReactNode }) {
  const counts = new Map<string, number>();
  for (const l of daamListings) {
    if (!l.unavailable) counts.set(l.brand, (counts.get(l.brand) ?? 0) + 1);
  }
  const storeBrands = brands
    .filter((b) => (counts.get(b.slug) ?? 0) >= 5)
    .sort((a, b) => (counts.get(b.slug) ?? 0) - (counts.get(a.slug) ?? 0))
    .map((b) => ({ slug: b.slug, name: b.name }));

  return (
    <>
      <Suspense>
        <StoreTopBar brands={storeBrands} />
      </Suspense>
      <Suspense>
        <SectionStrip />
      </Suspense>
      <div
        id="store-content"
        tabIndex={-1}
        className="flex flex-1 flex-col pb-20 outline-none md:pb-0"
      >
        {children}
      </div>
      <StoreFooter />
      <Toaster position="top-center" />
      <Suspense>
        <FloatingDoctor />
      </Suspense>
      <Suspense>
        <StoreComparePill />
      </Suspense>
      <Suspense>
        <StoreMobileNav />
      </Suspense>
    </>
  );
}
