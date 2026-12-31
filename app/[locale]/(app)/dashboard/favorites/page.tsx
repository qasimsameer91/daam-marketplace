import { Suspense } from "react";
import { Favorites } from "@/components/account/favorites";
import { RealFavorites } from "@/components/account/real-favorites";
import { Skeleton } from "@/components/ui/skeleton";
import { isRealAuthMode } from "@/lib/auth/auth-mode";
import { getMyFavorites } from "@/lib/data/my-account";

async function RealFavoritesLoader() {
  return <RealFavorites result={await getMyFavorites()} />;
}

export default function Page() {
  // Demo: sample favourites. Real sign-in: the member's own saved listings.
  if (!isRealAuthMode()) return <Favorites />;
  return (
    <Suspense
      fallback={
        <div role="status" aria-busy="true" className="space-y-6">
          <Skeleton className="h-10 w-1/3" />
          <div className="grid grid-cols-2 gap-3 xl:grid-cols-3">
            <Skeleton className="aspect-[4/5] rounded-card" />
            <Skeleton className="aspect-[4/5] rounded-card" />
          </div>
        </div>
      }
    >
      <RealFavoritesLoader />
    </Suspense>
  );
}
