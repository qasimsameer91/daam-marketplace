import { ArrowUpRight, ImageOff, UserRound } from "lucide-react";
import { getFormatter, getTranslations } from "next-intl/server";
import { AdminState } from "@/components/admin/admin-state";
import { ReviewActions } from "@/components/admin/review-actions";
import { StatusChip } from "@/components/admin/status-chip";
import { getAdminViewer, readModerationQueue, type QueueRow } from "@/lib/data/admin";
import { formatPKR } from "@/lib/domain/pricing";
import { Link } from "@/lib/i18n/navigation";

export default async function AdminListingsPage() {
  const [t, pta, format] = await Promise.all([
    getTranslations("Admin"),
    getTranslations("Pta"),
    getFormatter(),
  ]);
  const viewer = await getAdminViewer();
  if (viewer.state !== "ok") return <AdminState state={viewer.state} />;
  let queue: QueueRow[];
  try {
    queue = await readModerationQueue(viewer.client);
  } catch {
    return <AdminState state="load_error" />;
  }
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="text-xl font-semibold">{t("listings.title")}</h2>
        <p className="mt-1 text-sm text-muted-foreground">{t("listings.realIntro")}</p>
      </div>
      {queue.length === 0 ? (
        <p className="rounded-card border border-border bg-muted/40 p-6 text-sm text-muted-foreground">
          {t("listings.empty")}
        </p>
      ) : (
        <ul className="flex flex-col gap-3">
          {queue.map((row) => (
            <li key={row.id} className="rounded-card border border-border bg-surface p-4 md:p-5">
              <div className="flex flex-col gap-4 md:flex-row">
                <div className="relative aspect-square w-full max-w-28 shrink-0 overflow-hidden rounded-xl bg-sand">
                  {row.coverUrl ? (
                    // Seller's photo from the public bucket (already re-encoded, EXIF stripped).
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={row.coverUrl}
                      alt=""
                      className="size-full object-cover"
                      loading="lazy"
                    />
                  ) : (
                    <ImageOff aria-hidden className="m-auto mt-9 size-8 text-muted-foreground" />
                  )}
                </div>
                <div className="flex min-w-0 flex-1 flex-col gap-2">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <p className="min-w-0 font-medium">
                      <bdi>{row.title}</bdi>
                    </p>
                    <StatusChip
                      kind={row.status === "on_hold" ? "flagged" : "pending"}
                      label={t(
                        `listings.status.${row.status === "on_hold" ? "on_hold" : "pending_review"}`,
                      )}
                    />
                  </div>
                  <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                    <span className="font-mono text-sm text-ink tabular-nums">
                      {formatPKR(row.pricePkr)}
                    </span>
                    <span>{pta(`status.${row.ptaStatus}`)}</span>
                    <span className="inline-flex items-center gap-1">
                      <UserRound aria-hidden className="size-3.5" />
                      <bdi>{row.sellerName ?? t("listings.unnamedSeller")}</bdi>
                    </span>
                    {row.city ? <span>{row.city}</span> : null}
                    <span>{t("listings.photos", { count: row.imageCount })}</span>
                    {row.createdAt ? (
                      <time dateTime={row.createdAt}>
                        {format.dateTime(new Date(row.createdAt), {
                          dateStyle: "medium",
                          timeStyle: "short",
                          timeZone: "Asia/Karachi",
                        })}
                      </time>
                    ) : null}
                  </p>
                  {row.holdReasons.length ? (
                    <p className="text-xs font-medium text-danger-ink">
                      {t("listings.holdReasons")}:{" "}
                      {row.holdReasons
                        .map((r) =>
                          r === "duplicate_imei" || r === "stolen_imei"
                            ? t(`listings.hold.${r}`)
                            : r,
                        )
                        .join(", ")}
                    </p>
                  ) : null}
                  <Link
                    href={row.href}
                    prefetch={false}
                    className="editorial-text-link w-fit text-xs"
                  >
                    {t("listings.col.view")}
                    <ArrowUpRight aria-hidden className="size-3.5 rtl:-scale-x-100" />
                  </Link>
                  <p className="text-[11px] text-muted-foreground">{t("listings.viewNote")}</p>
                  <ReviewActions listingId={row.id} title={row.title} />
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
