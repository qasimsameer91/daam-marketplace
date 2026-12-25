import { getTranslations } from "next-intl/server";
import { FlaskConical, PlusCircle, Store } from "lucide-react";
import { EmptyState } from "@/components/daam/empty-state";
import { ShopViewsDashboard } from "@/components/shop-stats/shop-views-dashboard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getCurrentSellerId } from "@/lib/data/current-seller";
import { getSellerShopStats } from "@/lib/data/shop-stats";
import { Link } from "@/lib/i18n/navigation";

export default async function Page() {
  const [t, overview, shell] = await Promise.all([
    getTranslations("Dashboard.shop"),
    getTranslations("Dashboard.overview"),
    getTranslations("Shell"),
  ]);
  // The seller id comes from the server-side session only; nothing in the URL can change it.
  const sellerId = await getCurrentSellerId();
  const stats = sellerId ? await getSellerShopStats(sellerId) : null;

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-3xl font-semibold">{t("title")}</h1>
          {stats?.source === "sample" ? (
            <Badge variant="warning">
              <FlaskConical aria-hidden />
              {t("sampleChip")}
            </Badge>
          ) : null}
        </div>
        <p className="max-w-2xl text-sm text-muted-foreground">{t("intro")}</p>
      </header>

      {stats && stats.listings.length > 0 ? (
        <ShopViewsDashboard stats={stats} />
      ) : (
        <EmptyState
          icon={Store}
          title={t("emptyTitle")}
          description={t("emptyBody")}
          action={
            <Button asChild>
              <Link href="/sell">
                <PlusCircle aria-hidden />
                {overview("sell")}
              </Link>
            </Button>
          }
        />
      )}

      <section className="rounded-card border border-dashed border-border p-4 sm:p-5">
        <h2 className="font-semibold">{t("noShop")}</h2>
        <p className="mt-1 text-sm text-muted-foreground">{t("noShopBody")}</p>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <Button asChild variant="outline">
            <Link href="/for-shops">{shell("shopInfo")}</Link>
          </Button>
          <span className="text-sm text-muted-foreground">{t("createCta")}</span>
        </div>
      </section>
    </div>
  );
}
