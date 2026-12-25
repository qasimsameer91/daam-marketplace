import { getTranslations } from "next-intl/server";
import { BarChart3 } from "lucide-react";
import { Link } from "@/lib/i18n/navigation";

/**
 * Small note on public shop / seller pages pointing sellers to their free views dashboard.
 * Shows no numbers: the dashboard itself only ever shows the signed-in seller's own listings.
 */
export async function SellerDashboardLink({ kind }: { kind: "shop" | "seller" }) {
  const t = await getTranslations("SellerTools");
  return (
    <p className="mt-8 flex flex-wrap items-center gap-x-3 gap-y-2 rounded-card border border-dashed border-border p-4 text-sm text-muted-foreground">
      <BarChart3 aria-hidden className="size-4 shrink-0 text-foreground" />
      <span>{t(kind === "shop" ? "ownShop" : "ownProfile")}</span>
      <Link
        href="/dashboard/shop"
        prefetch={false}
        className="inline-flex min-h-11 items-center font-semibold text-foreground underline underline-offset-4"
      >
        {t("cta")}
      </Link>
    </p>
  );
}
