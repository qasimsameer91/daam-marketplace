import { Suspense } from "react";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { SavedSearchesList } from "@/components/account/saved-searches";
import { BellRing } from "lucide-react";
import { EmptyState } from "@/components/daam/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { isRealAuthMode } from "@/lib/auth/auth-mode";
import { getMySavedSearches } from "@/lib/data/my-saved-searches";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("SavedSearches");
  return { title: t("title"), robots: { index: false } };
}

async function Loader() {
  return <SavedSearchesList result={await getMySavedSearches()} />;
}

async function DemoNote() {
  const t = await getTranslations("SavedSearches");
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-semibold">{t("title")}</h1>
      <EmptyState icon={BellRing} title={t("demoTitle")} description={t("demoBody")} />
    </div>
  );
}

export default function Page() {
  if (!isRealAuthMode()) return <DemoNote />;
  return (
    <Suspense
      fallback={
        <div role="status" aria-busy="true" className="space-y-4">
          <Skeleton className="h-10 w-1/3" />
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
        </div>
      }
    >
      <Loader />
    </Suspense>
  );
}
