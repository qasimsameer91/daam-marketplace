import { ArrowUpRight } from "lucide-react";
import { getFormatter, getTranslations } from "next-intl/server";
import { AdminState } from "@/components/admin/admin-state";
import { ReportDecision } from "@/components/admin/report-decision";
import { StatusChip } from "@/components/admin/status-chip";
import { getAdminViewer, readReports, type AdminReport } from "@/lib/data/admin";
import { Link } from "@/lib/i18n/navigation";

const CHIP = {
  open: "open",
  reviewing: "reviewing",
  actioned: "resolved",
  dismissed: "dismissed",
} as const;

export default async function AdminReportsPage() {
  const [t, listing, format] = await Promise.all([
    getTranslations("Admin"),
    getTranslations("Listing"),
    getFormatter(),
  ]);
  const viewer = await getAdminViewer();
  if (viewer.state !== "ok") return <AdminState state={viewer.state} />;
  let reports: AdminReport[];
  try {
    reports = await readReports(viewer.client);
  } catch {
    return <AdminState state="load_error" />;
  }
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="text-xl font-semibold">{t("reports.title")}</h2>
        <p className="mt-1 text-sm text-muted-foreground">{t("reports.intro")}</p>
      </div>
      {reports.length === 0 ? (
        <p className="rounded-card border border-border bg-muted/40 p-6 text-sm text-muted-foreground">
          {t("reports.empty")}
        </p>
      ) : (
        <ul className="flex flex-col gap-3">
          {reports.map((r) => (
            <li key={r.id} className="rounded-card border border-border bg-surface p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-semibold">{listing(`reasons.${r.reason}`)}</p>
                  {r.createdAt ? (
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {format.dateTime(new Date(r.createdAt), {
                        dateStyle: "medium",
                        timeStyle: "short",
                        timeZone: "Asia/Karachi",
                      })}
                    </p>
                  ) : null}
                </div>
                <StatusChip kind={CHIP[r.status]} label={t(`reportStatus.${r.status}`)} />
              </div>
              {/* Reporter's words: plain text only. */}
              {r.details ? (
                <p className="mt-3 text-sm break-words whitespace-pre-line">{r.details}</p>
              ) : null}
              {r.resolutionNote ? (
                <p className="mt-2 text-xs text-muted-foreground">
                  {t("reports.note")}: <bdi>{r.resolutionNote}</bdi>
                </p>
              ) : null}
              {r.listingHref ? (
                <Link
                  href={r.listingHref}
                  prefetch={false}
                  className="editorial-text-link mt-3 inline-flex text-xs"
                >
                  <bdi>{r.listingTitle}</bdi>
                  <ArrowUpRight aria-hidden className="size-3.5 rtl:-scale-x-100" />
                </Link>
              ) : (
                <p className="mt-3 text-xs text-muted-foreground">
                  {t(`reports.target.${r.targetType}`)}
                </p>
              )}
              {r.status === "open" || r.status === "reviewing" ? (
                <ReportDecision reportId={r.id} />
              ) : null}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
