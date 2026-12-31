import { Suspense } from "react";
import { CircleAlert, LogIn } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { RealSettings } from "@/components/account/real-settings";
import { Settings } from "@/components/account/settings";
import { EmptyState } from "@/components/daam/empty-state";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { isRealAuthMode } from "@/lib/auth/auth-mode";
import { getMySettings } from "@/lib/data/my-account";
import { Link } from "@/lib/i18n/navigation";

async function RealSettingsLoader() {
  const [result, t, o] = await Promise.all([
    getMySettings(),
    getTranslations("Dashboard.settings.real"),
    getTranslations("Dashboard.overview"),
  ]);
  if (result.kind === "ok") return <RealSettings {...result.data} />;
  if (result.kind === "signed_out") {
    return (
      <EmptyState
        icon={LogIn}
        title={o("signedOutTitle")}
        description={o("signedOutBody")}
        action={
          <Button asChild>
            <Link href="/login?next=/dashboard/settings">{o("signIn")}</Link>
          </Button>
        }
      />
    );
  }
  return (
    <EmptyState
      variant="error"
      icon={CircleAlert}
      title={t("errorTitle")}
      description={t("errorBody")}
    />
  );
}

export default function Page() {
  // Demo: the sample profile. Real sign-in: the member's own profile from Supabase.
  if (!isRealAuthMode()) return <Settings />;
  return (
    <Suspense
      fallback={
        <div role="status" aria-busy="true" className="space-y-6">
          <Skeleton className="h-10 w-1/3" />
          <Skeleton className="h-96 w-full rounded-card" />
          <Skeleton className="h-40 w-full rounded-card" />
        </div>
      }
    >
      <RealSettingsLoader />
    </Suspense>
  );
}
