import { Suspense } from "react";
import { Overview } from "@/components/account/overview";
import { RealOverview } from "@/components/account/real-overview";
import { Skeleton } from "@/components/ui/skeleton";
import { isRealAuthMode } from "@/lib/auth/auth-mode";
import { getMyAccountOverview } from "@/lib/data/my-account";

async function RealAccount() {
  return <RealOverview result={await getMyAccountOverview()} />;
}

export default function Page() {
  // Demo: the sample account. Real sign-in: the member's own profile and counts from Supabase.
  if (!isRealAuthMode()) return <Overview />;
  return (
    <Suspense
      fallback={
        <div role="status" aria-busy="true" className="space-y-6">
          <Skeleton className="h-24 w-full rounded-card" />
          <div className="grid grid-cols-3 gap-2 sm:gap-4">
            <Skeleton className="h-28 rounded-card" />
            <Skeleton className="h-28 rounded-card" />
            <Skeleton className="h-28 rounded-card" />
          </div>
        </div>
      }
    >
      <RealAccount />
    </Suspense>
  );
}
