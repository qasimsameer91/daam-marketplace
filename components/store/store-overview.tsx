import { Battery, Camera, Cpu, Smartphone } from "lucide-react";
import { getTranslations } from "next-intl/server";
import type { StoreSpecs } from "@/lib/mock/daam-store-specs";
import { cardSpecsFor } from "@/lib/store/card-specs";
import { launchParts, overviewTiles } from "@/lib/store/overview";

const ICONS = { display: Smartphone, camera: Camera, battery: Battery, performance: Cpu } as const;

/**
 * "At a glance" band under the buy box: one short line and up to four big numbers (screen,
 * main camera, battery, chip), all read from the phone's spec page. Nothing shows when the
 * spec page has fewer than two of them.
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
    <section aria-labelledby="store-overview" className="ap-overview mt-16">
      <p className="ap-overview-eyebrow">{t("eyebrow")}</p>
      <h2 id="store-overview" className="ap-overview-title">
        {t("title", { name })}
      </h2>
      <p className="ap-overview-intro">{when ? t("intro", { date: when }) : t("introNoDate")}</p>
      <ul className="ap-overview-grid">
        {tiles.map((tile) => {
          const Icon = ICONS[tile.key];
          const sub =
            tile.key === "camera" && tile.sub
              ? t("front", { mp: tile.sub })
              : tile.key === "battery" && tile.sub
                ? t("charging", { w: tile.sub })
                : tile.sub;
          return (
            <li key={tile.key} className="ap-overview-tile">
              <Icon aria-hidden className="ap-overview-icon" strokeWidth={1.6} />
              <span className="ap-overview-label">{t(tile.key)}</span>
              <bdi dir="ltr" className="ap-overview-value">
                {tile.value}
              </bdi>
              {sub ? <span className="ap-overview-sub">{sub}</span> : null}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
