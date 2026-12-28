"use client";

import { useMemo, useState } from "react";
import { useFormatter, useTranslations } from "next-intl";
import {
  BatteryMedium,
  Camera,
  Eye,
  Info,
  Lock,
  MessageCircle,
  Minus,
  Sparkles,
  Tag,
  TrendingDown,
  TrendingUp,
  Trophy,
  type LucideIcon,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Sparkline } from "@/components/shop-stats/sparkline";
import { Link } from "@/lib/i18n/navigation";
import {
  mostViewed,
  rankByViews,
  totalViews,
  type ShopTipKey,
  type Trend,
} from "@/lib/domain/listing-views";
import type { ShopStats } from "@/lib/data/shop-stats";
import { cn } from "@/lib/utils";

type Range = 7 | 30;

const TIP_ICONS: Record<ShopTipKey, LucideIcon> = {
  photos: Camera,
  price: Tag,
  battery: BatteryMedium,
  reply: MessageCircle,
};

const TREND_ICONS: Record<Trend["direction"], LucideIcon> = {
  up: TrendingUp,
  down: TrendingDown,
  flat: Minus,
  new: Sparkles,
  none: Minus,
};

/** Views dashboard body. Numbers come from the server for the signed-in seller only. */
export function ShopViewsDashboard({ stats }: { stats: ShopStats }) {
  const t = useTranslations("Dashboard.shop");
  const tabs = useTranslations("Dashboard.listings.tabs");
  const format = useFormatter();
  const [range, setRange] = useState<Range>(7);
  const sample = stats.source === "sample";
  const n = (value: number) => format.number(value);

  const rows = useMemo(
    () =>
      rankByViews(
        stats.listings.map((l) => ({
          ...l,
          views: range === 7 ? l.views7 : l.views30,
          recent: l.daily.slice(-range),
        })),
      ),
    [stats.listings, range],
  );
  const top = mostViewed(rows);
  const overallRecent = stats.overall.daily.slice(-range);
  const total = totalViews(overallRecent);
  const live = stats.listings.filter((l) => l.status !== "pending").length;

  const trendText = (trend: Trend) =>
    trend.direction === "up"
      ? t("trend.up", { percent: trend.percent ?? 0 })
      : trend.direction === "down"
        ? t("trend.down", { percent: Math.abs(trend.percent ?? 0) })
        : t(`trend.${trend.direction}`);
  const viewsText = (count: number) => t("viewsCount", { count });

  return (
    <div className="space-y-6">
      {sample ? (
        <p className="flex gap-3 rounded-card border border-border bg-muted/60 p-4 text-sm text-muted-foreground">
          <Info aria-hidden className="mt-0.5 size-4 shrink-0 text-foreground" />
          <span>{t("sampleNote")}</span>
        </p>
      ) : null}

      {/* RANGE */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="group"
          aria-label={t("rangeLabel")}
          className="inline-flex rounded-button border border-border bg-card p-1"
        >
          {([7, 30] as const).map((days) => (
            <button
              key={days}
              type="button"
              aria-pressed={range === days}
              onClick={() => setRange(days)}
              className={cn(
                "min-h-11 min-w-20 rounded-[8px] px-4 text-sm font-medium focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
                range === days
                  ? "bg-lime font-semibold text-ink"
                  : "text-muted-foreground hover:bg-muted",
              )}
            >
              {t("rangeDays", { days })}
            </button>
          ))}
        </div>
        <p className="flex items-center gap-2 text-xs text-muted-foreground">
          <Lock aria-hidden className="size-3.5" />
          {t("privacy")}
        </p>
      </div>

      {/* KPIs */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <section className="rounded-card border border-border bg-card p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm text-muted-foreground">{t("totalViews")}</h2>
            <Eye aria-hidden className="size-5 text-muted-foreground" />
          </div>
          <p className="mt-3 font-mono text-3xl font-semibold" aria-live="polite">
            {n(total)}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">{t("inLastDays", { days: range })}</p>
          <TrendLine trend={stats.overall.trend} text={trendText(stats.overall.trend)} />
        </section>

        <section className="rounded-card border border-border bg-card p-4 sm:p-5">
          <h2 className="text-sm text-muted-foreground">{t("perDay")}</h2>
          <Sparkline
            values={overallRecent}
            label={t("chartLabel", { count: total, days: range })}
            className="mt-3 h-16 w-full"
          />
          <p className="mt-2 text-xs text-muted-foreground">{t("liveListings", { count: live })}</p>
        </section>

        <section className="rounded-card border border-border bg-card p-4 sm:col-span-2 sm:p-5 lg:col-span-1">
          <span className="inline-flex items-center gap-1.5 rounded-chip bg-lime px-2.5 py-1 text-xs font-semibold text-ink">
            <Trophy aria-hidden className="size-3.5" />
            {t("mostViewed")}
          </span>
          {top ? (
            <>
              <h2 className="mt-3 text-lg leading-snug font-semibold">
                <Link href={top.href} className="hover:underline">
                  {top.title}
                </Link>
              </h2>
              <p className="font-mono text-sm text-muted-foreground">{top.variant}</p>
              <p className="mt-2 font-mono text-2xl font-semibold">{viewsText(top.views)}</p>
              <p className="text-xs text-muted-foreground">{t("inLastDays", { days: range })}</p>
            </>
          ) : (
            <p className="mt-3 text-sm text-muted-foreground">{t("noTop")}</p>
          )}
        </section>
      </div>

      {/* PER LISTING */}
      <section aria-labelledby="per-listing" className="rounded-card border border-border bg-card">
        <h2 id="per-listing" className="px-4 pt-4 text-lg font-semibold sm:px-5 sm:pt-5">
          {t("tableTitle")}
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[520px] text-sm">
            <caption className="px-4 pt-1 pb-3 text-start text-xs text-muted-foreground sm:px-5">
              {t("tableCaption", { days: range })}
            </caption>
            <thead>
              <tr className="border-y border-border text-xs text-muted-foreground">
                <th scope="col" className="px-4 py-2 text-start font-medium sm:ps-5">
                  {t("colPhone")}
                </th>
                <th scope="col" className="px-3 py-2 text-start font-medium">
                  {t("colStatus")}
                </th>
                <th scope="col" className="px-3 py-2 text-end font-medium">
                  {t("colViews")}
                </th>
                <th scope="col" className="px-4 py-2 text-end font-medium sm:pe-5">
                  {t("colTrend")}
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row, i) => (
                <tr key={row.id} className="border-b border-border last:border-b-0">
                  <th scope="row" className="px-4 py-3 text-start font-normal sm:ps-5">
                    <span className="flex items-center gap-2">
                      <span className="w-5 shrink-0 font-mono text-xs text-muted-foreground">
                        {i + 1}
                      </span>
                      <span className="min-w-0">
                        <Link
                          href={row.href}
                          className="block truncate font-medium hover:underline"
                        >
                          {row.title}
                        </Link>
                        <span className="block font-mono text-xs text-muted-foreground">
                          {row.variant}
                        </span>
                      </span>
                    </span>
                  </th>
                  <td className="px-3 py-3">
                    <Badge variant={row.status === "active" ? "success" : "neutral"}>
                      {row.status === "pending" ? t("notLive") : tabs(row.status)}
                    </Badge>
                  </td>
                  <td className="px-3 py-3 text-end font-mono font-semibold">{n(row.views)}</td>
                  <td className="px-4 py-3 sm:pe-5">
                    <div className="flex justify-end">
                      <Sparkline
                        values={row.recent}
                        label={`${row.title}: ${t("chartLabel", { count: row.views, days: range })}. ${trendText(row.trend)}`}
                      />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* TIPS */}
      <section
        aria-labelledby="tips-title"
        className="rounded-card border border-border p-4 sm:p-5"
      >
        <h2 id="tips-title" className="text-lg font-semibold">
          {t("tipsTitle")}
        </h2>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2">
          {stats.tips.map(({ key, count }) => {
            const Icon = TIP_ICONS[key];
            return (
              <li key={key} className="flex gap-3 rounded-card bg-muted/60 p-3">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-lime text-ink">
                  <Icon aria-hidden className="size-4" />
                </span>
                <span className="text-sm">
                  {t(`tips.${key}`)}
                  {count > 0 ? (
                    <span className="mt-0.5 block text-xs text-muted-foreground">
                      {t("tipFits", { count })}
                    </span>
                  ) : null}
                </span>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}

function TrendLine({ trend, text }: { trend: Trend; text: string }) {
  const Icon = TREND_ICONS[trend.direction];
  return (
    <p className="mt-3 flex items-center gap-1.5 text-xs font-medium">
      <Icon aria-hidden className="size-4 shrink-0 rtl:-scale-x-100" />
      {text}
    </p>
  );
}
