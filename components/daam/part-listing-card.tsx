import Image from "next/image";
import { MonitorCheck, MonitorX, Pickaxe, ShieldCheck, ShieldOff } from "lucide-react";
import { useTranslations } from "next-intl";
import type { CSSProperties } from "react";
import { PartIcon } from "@/components/store/part-icon";
import type { MarketPartCategory, PartCondition } from "@/lib/domain/part-listing";
import { formatPKR } from "@/lib/domain/pricing";
import { cn } from "@/lib/utils";

/** Public fields a PC part card needs. No phone numbers or private seller data. */
export interface PartListingCardData {
  id: string;
  category: MarketPartCategory;
  /** "MSI RTX 3060 Ventus 2X" */
  title: string;
  /** "16GB", "1TB", "27″" or "" */
  specLabel: string;
  condition: PartCondition;
  pricePkr: number;
  city: string;
  usedForMining: boolean | null;
  warrantyMonths: number | null;
  hasDeadPixels: boolean | null;
  /** Local photo (sell preview) or null: the part icon shows instead. */
  imageUrl: string | null;
  /** Sample rows on the /parts preview; never set for seller uploads. */
  isDemo?: boolean;
}

/**
 * The marketplace card for a PC part: the same soft `mk-card` look as phone listings
 * (fix-market.css), with part facts instead of PTA/battery. Every status chip has an icon and a
 * label, never colour alone. Not a link yet: part detail pages come with real listings.
 */
export function PartListingCard({
  listing,
  className,
  style,
  headingLevel = 3,
}: {
  listing: PartListingCardData;
  className?: string;
  style?: CSSProperties;
  headingLevel?: 2 | 3;
}) {
  const t = useTranslations("PartSell");
  const Heading = headingLevel === 2 ? "h2" : "h3";
  const chips: { key: string; icon: typeof Pickaxe; label: string; warn?: boolean }[] = [];
  if (listing.usedForMining !== null)
    chips.push({
      key: "mining",
      icon: Pickaxe,
      label: listing.usedForMining ? t("card.mined") : t("card.notMined"),
      warn: listing.usedForMining,
    });
  if (listing.warrantyMonths !== null)
    chips.push(
      listing.warrantyMonths > 0
        ? {
            key: "warranty",
            icon: ShieldCheck,
            label: t("card.warranty", { months: listing.warrantyMonths }),
          }
        : { key: "warranty", icon: ShieldOff, label: t("card.noWarranty") },
    );
  if (listing.hasDeadPixels !== null)
    chips.push(
      listing.hasDeadPixels
        ? { key: "pixels", icon: MonitorX, label: t("card.deadPixels"), warn: true }
        : { key: "pixels", icon: MonitorCheck, label: t("card.noDeadPixels") },
    );

  return (
    <article
      data-slot="part-listing-card"
      style={style}
      className={cn("mk-card group relative flex flex-col bg-white", className)}
    >
      <div className="mk-ph relative flex aspect-[4/3] flex-col items-center justify-center overflow-hidden bg-sand">
        {listing.imageUrl ? (
          <Image
            src={listing.imageUrl}
            alt={listing.title}
            fill
            unoptimized
            sizes="(min-width: 1024px) 25vw, 50vw"
            className="object-cover"
          />
        ) : (
          <span role="img" aria-label={t("card.illustrative")}>
            <PartIcon category={listing.category} className="size-16 text-ink/40" />
          </span>
        )}
        {listing.isDemo ? (
          <span className="mk-pill absolute start-[10px] top-[10px] rounded-full bg-paper px-2.5 py-[3px] text-[11px] font-semibold text-ink">
            {t("card.sample")}
          </span>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col px-[15px] pt-[14px] pb-4">
        <Heading className="font-display text-xl font-bold tracking-[-0.4px]">
          <bdi>{listing.title}</bdi>
        </Heading>
        <div className="mt-0.5 text-[13px] font-semibold text-slate">
          {t(`category.${listing.category}`)}
          {listing.specLabel ? (
            <>
              {" · "}
              <bdi dir="ltr" className="font-mono">
                {listing.specLabel}
              </bdi>
            </>
          ) : null}
        </div>
        <div className="mt-[11px]">
          <bdi dir="ltr" className="mk-price font-mono text-[17px] font-semibold">
            {formatPKR(listing.pricePkr)}
          </bdi>
        </div>
        {chips.length ? (
          <ul className="mt-[10px] flex flex-wrap gap-[6px]">
            {chips.map(({ key, icon: Icon, label, warn }) => (
              <li
                key={key}
                className={cn(
                  "mk-pill inline-flex items-center gap-1 rounded-full px-2.5 py-[3px] text-[11px] font-semibold",
                  warn ? "bg-warning text-warning-ink" : "mk-chip bg-sand",
                )}
              >
                <Icon aria-hidden className="size-3.5" />
                {label}
              </li>
            ))}
          </ul>
        ) : null}
        <div className="mk-meta mt-auto flex items-center gap-[7px] pt-[11px] text-[12.5px] font-semibold text-slate">
          <span className="min-w-0 truncate">◉ {listing.city}</span>
          <span aria-hidden className="opacity-40">
            |
          </span>
          <span className="shrink-0">{t(`condition.${listing.condition}`)}</span>
        </div>
      </div>
    </article>
  );
}
