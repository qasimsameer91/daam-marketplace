import { ArrowUpRight, Ban, Clock, Flag, PauseCircle, Smartphone, Users } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { AdminState } from "@/components/admin/admin-state";
import { getAdminViewer, readOverview, type AdminOverview } from "@/lib/data/admin";
import { Link } from "@/lib/i18n/navigation";

type TileKey =
  "liveListings" | "pendingReview" | "onHold" | "openReports" | "members" | "suspended";
const TILES: { key: TileKey; Icon: LucideIcon; href: string }[] = [
  { key: "pendingReview", Icon: Clock, href: "/admin/listings" },
  { key: "onHold", Icon: PauseCircle, href: "/admin/listings" },
  { key: "liveListings", Icon: Smartphone, href: "/phones" },
  { key: "openReports", Icon: Flag, href: "/admin/reports" },
  { key: "members", Icon: Users, href: "/admin/users" },
  { key: "suspended", Icon: Ban, href: "/admin/users" },
];

export default async function AdminOverviewPage() {
  const t = await getTranslations("Admin");
  const viewer = await getAdminViewer();
  if (viewer.state !== "ok") return <AdminState state={viewer.state} />;
  let overview: AdminOverview;
  try {
    overview = await readOverview(viewer.client, viewer.isAdmin);
  } catch {
    return <AdminState state="load_error" />;
  }
  return (
    <section aria-labelledby="stats-title" className="flex flex-col gap-4">
      <h2 id="stats-title" className="text-xl font-semibold">
        {t("overview.statsTitle")}
      </h2>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {TILES.filter(({ key }) => overview[key] !== null).map(({ key, Icon, href }) => (
          <Link
            key={key}
            href={href}
            prefetch={false}
            className="group flex flex-col gap-3 rounded-card border border-border bg-surface p-5 transition-transform hover:-translate-y-0.5 reduced-motion:hover:translate-y-0"
          >
            <span className="flex items-center justify-between text-muted-foreground">
              <Icon aria-hidden className="size-5" strokeWidth={1.6} />
              <ArrowUpRight
                aria-hidden
                className="size-4 opacity-0 transition-opacity group-hover:opacity-100 rtl:-scale-x-100"
              />
            </span>
            <span className="font-mono text-3xl font-semibold tabular-nums">{overview[key]}</span>
            <span className="text-xs text-muted-foreground">{t(`overview.${key}`)}</span>
          </Link>
        ))}
      </div>
      <p className="text-xs text-muted-foreground">{t("overview.auditNote")}</p>
    </section>
  );
}
