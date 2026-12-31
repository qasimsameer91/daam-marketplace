import type { Metadata } from "next";
import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { getLocale, getTranslations } from "next-intl/server";
import { SellEntry } from "@/components/sell/sell-entry";
import { SellWizard } from "@/components/sell/sell-wizard";
import { ApSceneHero } from "@/components/landing/ap-scene-hero";
import { ApShell } from "@/components/landing/ap-shell";
import { RENDER_BASE } from "@/lib/landing/data";
import { getSellCatalog } from "@/lib/catalog/seed-catalog";
import { getSeedContentBlocks } from "@/lib/content/seed-content-blocks";
import { NETWORK_LOCKS, PTA_STATUSES } from "@/lib/domain/pta";
import { isPartListingsOn } from "@/lib/flags/part-listings";
import { isAppLocale } from "@/lib/i18n/routing";
import { mockDaamRanges } from "@/lib/mock/marketplace";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Sell");
  return { title: `${t("title")} | Pakfon`, robots: { index: false } };
}

export default async function SellPage() {
  const common = await getTranslations("Common");
  const ap = await getTranslations("Ap");
  const locale = await getLocale();
  const [catalog, blocks] = await Promise.all([
    getSellCatalog(),
    getSeedContentBlocks(isAppLocale(locale) ? locale : "en"),
  ]);
  // Only the explainer copy the wizard shows (content_blocks), not the whole table.
  const keys = [
    ...PTA_STATUSES.map((s) => `pta_status.${s}`),
    ...NETWORK_LOCKS.map((l) => `network_lock.${l}`),
  ];
  const copy = Object.fromEntries(keys.map((k) => [k, blocks.get(k) ?? ""]));

  return (
    <ApShell className="ap-inner">
      <ApSceneHero
        title={ap("sellTitle")}
        grey={ap("sellGrey")}
        sub={ap("sellSub")}
        image={`${RENDER_BASE}market/sell.png`}
      />
      <main className="ap-wrap ap-inner-main ap-panel-wrap">
        <div className="ap-panel">
          <Suspense
            fallback={
              <div role="status" aria-label={common("loading")} className="space-y-6">
                <Skeleton className="h-10 w-2/3" />
                <Skeleton className="h-6 w-full" />
                <Skeleton className="h-48 w-full" />
                <Skeleton className="h-11 w-full" />
              </div>
            }
          >
            {/* PC parts (NEXT_PUBLIC_PART_LISTINGS=on) add a "What are you selling?" step first.
                Off: the phone wizard exactly as before. */}
            {isPartListingsOn() ? (
              <SellEntry catalog={catalog} copy={copy} daamRanges={mockDaamRanges()} />
            ) : (
              <SellWizard catalog={catalog} copy={copy} daamRanges={mockDaamRanges()} />
            )}
          </Suspense>
        </div>
      </main>
    </ApShell>
  );
}
