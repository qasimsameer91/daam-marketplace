import { Suspense } from "react";
import { Notifications } from "@/components/account/notifications";
import { RealNotifications } from "@/components/account/real-notifications";
import { Skeleton } from "@/components/ui/skeleton";
import { isRealAuthMode } from "@/lib/auth/auth-mode";
import { getMyNotifications } from "@/lib/data/my-account";

async function RealNotificationsLoader() {
  return <RealNotifications result={await getMyNotifications()} />;
}

export default function Page() {
  // Demo: sample notifications. Real sign-in: the member's own notifications.
  if (!isRealAuthMode()) return <Notifications />;
  return (
    <Suspense
      fallback={
        <main
          role="status"
          aria-busy="true"
          className="mx-auto w-full max-w-3xl space-y-4 px-4 py-8"
        >
          <Skeleton className="h-10 w-1/2" />
          <Skeleton className="h-20 w-full rounded-card" />
          <Skeleton className="h-20 w-full rounded-card" />
        </main>
      }
    >
      <RealNotificationsLoader />
    </Suspense>
  );
}
