import {
  ArrowUpRight,
  Smartphone,
  Image as ImageIcon,
  Settings,
  Megaphone,
  PackageCheck,
  PackageX,
  Layers,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Link } from "@/lib/i18n/navigation";
import { DAAM_PHONES } from "@/lib/mock/daam-catalog";
import manifest from "@/lib/catalog/box-packed-manifest.json";
import { phoneKey } from "@/lib/catalog/overrides";

type Manifest = Record<string, string[]>;
const typed = manifest as Manifest;

export default async function AdminOverviewPage() {
  const t = await getTranslations("Admin");

  // Real numbers
  const total = DAAM_PHONES.length;
  const available = DAAM_PHONES.filter((p) => p.available);
  const discontinued = total - available.length;
  const covered = available.filter(
    (p) => (typed[phoneKey(p.brand, p.name)]?.length ?? 0) > 0,
  ).length;
  const missing = available.length - covered;
  const totalImages = Object.values(typed).reduce((n, arr) => n + arr.length, 0);
  const brandCount = new Set(DAAM_PHONES.map((p) => p.brand)).size;

  const stats: { label: string; value: number | string; tone?: "lime" | "white" }[] = [
    { label: t("overview.totalPhones"), value: total },
    { label: t("overview.availablePhones"), value: available.length, tone: "lime" },
    { label: t("overview.discontinued"), value: discontinued },
    { label: t("overview.brands"), value: brandCount },
    { label: t("overview.withImages"), value: covered },
    { label: t("overview.missingImages"), value: missing },
    { label: t("overview.totalImages"), value: totalImages },
    {
      label: t("overview.coverPct"),
      value: `${available.length === 0 ? 0 : Math.round((covered / available.length) * 100)}%`,
      tone: "lime",
    },
  ];

  type TileKey = "catalog" | "images" | "site" | "promotions";
  const tiles: { key: TileKey; title: string; help: string; Icon: LucideIcon; href: string }[] = [
    {
      key: "catalog",
      title: t("overview.tile.catalog.title"),
      help: t("overview.tile.catalog.help"),
      Icon: Smartphone,
      href: "/admin/catalog",
    },
    {
      key: "images",
      title: t("overview.tile.images.title"),
      help: t("overview.tile.images.help"),
      Icon: ImageIcon,
      href: "/admin/images",
    },
    {
      key: "site",
      title: t("overview.tile.site.title"),
      help: t("overview.tile.site.help"),
      Icon: Settings,
      href: "/admin/site",
    },
    {
      key: "promotions",
      title: t("overview.tile.promotions.title"),
      help: t("overview.tile.promotions.help"),
      Icon: Megaphone,
      href: "/admin/promotions",
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      {/* STATS */}
      <section aria-labelledby="stats-title">
        <h2 id="stats-title" className="sr-only">
          {t("overview.statsTitle")}
        </h2>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {stats.map((s) => (
            <div
              key={s.label}
              className={`border-2 border-ink p-4 ${s.tone === "lime" ? "bg-lime" : "bg-white"}`}
            >
              <div className="text-[10px] font-bold tracking-wide text-slate uppercase">
                {s.label}
              </div>
              <div className="mt-1 font-display text-3xl font-extrabold tabular-nums">
                {s.value}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ACTIONS */}
      <section aria-labelledby="actions-title">
        <h2 id="actions-title" className="mb-3 font-display text-lg font-extrabold">
          {t("overview.whatToDo")}
        </h2>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {tiles.map(({ key, title, help, Icon, href }) => (
            <Link
              key={key}
              href={href}
              prefetch={false}
              className="group flex flex-col gap-2 border-2 border-ink bg-white p-5 transition-transform hover:-translate-y-1 hover:shadow-[6px_6px_0_var(--color-ink)] reduced-motion:hover:translate-y-0 reduced-motion:hover:shadow-none"
            >
              <span className="flex items-center justify-between">
                <Icon aria-hidden className="size-6" strokeWidth={1.6} />
                <ArrowUpRight
                  aria-hidden
                  className="size-4 opacity-0 transition-opacity group-hover:opacity-100"
                />
              </span>
              <div className="mt-2 font-display text-base font-extrabold">{title}</div>
              <p className="text-xs text-muted-foreground">{help}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* STATUS BREAKDOWN */}
      <section className="border-2 border-ink bg-white p-4">
        <h2 className="mb-3 font-display text-lg font-extrabold">{t("overview.status")}</h2>
        <ul className="flex flex-col gap-2 text-sm">
          <li className="flex items-center gap-3">
            <PackageCheck aria-hidden className="size-5 text-success-ink" />
            <span className="font-semibold">
              {t("overview.availableLine", { n: available.length })}
            </span>
          </li>
          <li className="flex items-center gap-3">
            <PackageX aria-hidden className="size-5 text-danger-ink" />
            <span className="font-semibold">
              {t("overview.discontinuedLine", { n: discontinued })}
            </span>
          </li>
          <li className="flex items-center gap-3">
            <Layers aria-hidden className="size-5" />
            <span className="font-semibold">{t("overview.imagesLine", { n: totalImages })}</span>
          </li>
        </ul>
      </section>
    </div>
  );
}
