import { Suspense } from "react";
import { MyListings } from "@/components/account/my-listings";
import { RealMyListings } from "@/components/account/real-my-listings";
import { Skeleton } from "@/components/ui/skeleton";
import { isRealAuthMode } from "@/lib/auth/auth-mode";
import { getMyListings } from "@/lib/data/my-listings";

async function RealListings() {
  return <RealMyListings result={await getMyListings()} />;
}

export default function Page() {
  // Preview (default): sample listings. Real accounts: the signed-in seller's own listings.
  if (!isRealAuthMode()) return <MyListings />;
  return (
    <Suspense
      fallback={
        <div role="status" className="space-y-4">
          <Skeleton className="h-10 w-1/2" />
          <Skeleton className="h-11 w-full" />
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-32 w-full" />
        </div>
      }
    >
      <RealListings />
    </Suspense>
  );
}
