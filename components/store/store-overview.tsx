import type { CSSProperties } from "react";
import { Battery, Camera, Cpu, Smartphone, type LucideIcon } from "lucide-react";
import { getTranslations } from "next-intl/server";
import type { StoreSpecs } from "@/lib/mock/daam-store-specs";
import { cardSpecsFor } from "@/lib/store/card-specs";
import { launchParts, overviewTiles } from "@/lib/store/overview";

const ICONS = { display: Smartphone, camera: Camera, battery: Battery, performance: Cpu } as const;

/** One big-number tile of the "at a glance" band, ready to draw. */
export interface OverviewBandTile {
  key: string;
  icon: LucideIcon;
  label: string;
  value: string;
  sub?: string;
  /**
   * Smaller value text. "medium": same as usual on wide screens, smaller on phones so a value
   * like "6000 MT/s" stays on one line; "long": smaller everywhere (a list of ports).
   * Phones never set it.
   */
  size?: "medium" | "long";
}

/** Value sizes. The band's own size is clamp(26px, 3.2vw, 40px) (fix-store.css). */
const VALUE_SIZE: Record<"medium" | "long", CSSProperties> = {
  medium: { fontSize: "clamp(20px, 3.2vw, 40px)" },
  long: { fontSize: "clamp(18px, 1.9vw, 24px)", lineHeight: 1.25 },
};

/**
 * The "at a glance" band under a product's buy box: eyebrow, title, one short line and up to
 * four tiles. Shared by phones, laptops and PC parts so every product page reads the same.
 */
export function OverviewBand({
  eyebrow,
  title,
  intro,
  tiles,
}: {
  eyebrow: string;
  title: string;
  intro: string;
  tiles: OverviewBandTile[];
}) {
  return (
    <section aria-labelledby="store-overview" className="ap-overview mt-16">
      <p className="ap-overview-eyebrow">{eyebrow}</p>
      <h2 id="store-overview" className="ap-overview-title">
        {title}
      </h2>
      <p className="ap-overview-intro">{intro}</p>
      <ul className="ap-overview-grid">
        {tiles.map(({ key, icon: Icon, label, value, sub, size }) => (
          <li key={key} className="ap-overview-tile">
            <Icon aria-hidden className="ap-overview-icon" strokeWidth={1.6} />
            <span className="ap-overview-label">{label}</span>
            <bdi
              dir="ltr"
              className="ap-overview-value"
              style={size ? VALUE_SIZE[size] : undefined}
            >
              {value}
            </bdi>
            {sub ? <span className="ap-overview-sub">{sub}</span> : null}
          </li>
        ))}
      </ul>
    </section>
  );
}

/**
 * "At a glance" band on a phone page: up to four big numbers (screen, main camera, battery,
 * chip), all read from the phone's spec page. Nothing shows when the spec page has fewer than
 * two of them.
 */
export async function StoreOverview({
  name,
  specs,
  locale,
}: {
  name: string;
  specs: StoreSpecs | undefined;
  locale: string;
}) {
  const t = await getTranslations("DaamStore.overview");
  const tiles = overviewTiles(specs, cardSpecsFor(name));
  if (tiles.length < 2) return null;
  const launch = launchParts(specs?.launch_date);
  const when = launch
    ? new Intl.DateTimeFormat(locale === "ur" ? "ur-PK" : "en-PK", {
        year: "numeric",
        ...(launch.month ? { month: "long" } : {}),
      }).format(new Date(launch.year, Math.max(0, launch.month - 1), 1))
    : null;

  return (
    <OverviewBand
      eyebrow={t("eyebrow")}
      title={t("title", { name })}
      intro={when ? t("intro", { date: when }) : t("introNoDate")}
      tiles={tiles.map((tile) => ({
        key: tile.key,
        icon: ICONS[tile.key],
        label: t(tile.key),
        value: tile.value,
        sub:
          tile.key === "camera" && tile.sub
            ? t("front", { mp: tile.sub })
            : tile.key === "battery" && tile.sub
              ? t("charging", { w: tile.sub })
              : tile.sub,
      }))}
    />
  );
}
