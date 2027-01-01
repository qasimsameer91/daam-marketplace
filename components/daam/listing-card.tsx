import type { CSSProperties } from "react";
import { FlaskConical } from "lucide-react";
import { CatalogImage } from "@/components/daam/catalog-image";
import { useTranslations } from "next-intl";
import type { PhoneCondition } from "@/lib/domain/condition";
import type { DaamBand } from "@/lib/domain/daam-meter";
import type { NetworkLock, PtaStatus } from "@/lib/domain/pta";
import { formatPKR } from "@/lib/domain/pricing";
import { Link } from "@/lib/i18n/navigation";
import { cn } from "@/lib/utils";
import { SaveStar } from "./save-star";

/** Public fields a card needs. No phone numbers or IMEI data ever reach this shape. */
export interface ListingCardData {
  id: string;
  href: string;
  /** "iPhone 14 Pro" */
  modelName: string;
  /** "256GB" or "8/256GB" */
  variantLabel: string;
  pricePkr: number;
  daamBand: DaamBand;
  ptaStatus: PtaStatus;
  networkLock: NetworkLock;
  condition: PhoneCondition;
  batteryHealth: number | null;
  city: string;
  area: string | null;
  publishedAt: string;
  imageUrl: string | null;
  /** Only local demonstration fixtures; never set for seller uploads. */
  isDemo?: boolean;
  isFeatured: boolean;
  verification: VerificationKindLike | null;
  isFavorited?: boolean;
  /** Discontinued / out-of-stock: shown with a "Not available" tag and dimmed. */
  unavailable?: boolean;
  /** Pakfon's own box-packed stock — no chat/bid social proof shown. */
  soldByDaam?: boolean;
}

type VerificationKindLike = "shop" | "id" | string;

interface ListingCardProps {
  listing: ListingCardData;
  /** Request time, kept for API compatibility. */
  now: Date;
  /** Eager-load the image (first row above the fold). */
  priority?: boolean;
  className?: string;
  /** CSS custom properties for the entrance/reveal class (lib/browse/motion). */
  style?: CSSProperties;
  onFavoriteToggle?: (value: boolean) => void;
  headingLevel?: 2 | 3;
}

/**
 * Listing card, soft landing look (fix-market.css, .mk-card): no outlines, rounded corners,
 * pill chips. placeholder ("Seller's photo") → name → storage → plain price →
 * PTA badge + battery → ◉ city · condition. The whole card is one link.
 */
export function ListingCard({
  listing,
  priority = false,
  className,
  style,
  onFavoriteToggle,
  headingLevel = 3,
}: ListingCardProps) {
  const t = useTranslations("ListingCard");
  const pta = useTranslations("Pta");
  const condition = useTranslations("Condition");
  const approved = listing.ptaStatus === "pta_approved";
  const Heading = headingLevel === 2 ? "h2" : "h3";
  // Deterministic demo "social proof": how many people chatted / bid on this listing.
  const seed = [...listing.id].reduce((sum, ch) => sum + ch.charCodeAt(0), 0);
  const chats = listing.unavailable ? 0 : seed % 37;
  const bids = listing.unavailable ? 0 : seed % 11;

  return (
    <article
      data-slot="listing-card"
      style={style}
      className={cn(
        "mk-card group relative flex flex-col bg-white",
        // Lift + slow photo zoom on mouse/trackpad hover: "Pakfon browse motion" in globals.css.
        "browse-lift hover:shadow-lift reduced-motion:hover:shadow-none",
        listing.unavailable && "opacity-70",
        className,
      )}
    >
      <div className="mk-ph relative flex aspect-[4/3] flex-col items-center justify-center gap-[7px] overflow-hidden bg-sand">
        {listing.imageUrl ? (
          <CatalogImage
            src={listing.imageUrl}
            alt={listing.isDemo ? t("illustrativeImage") : listing.modelName}
            fill
            loading={priority ? "eager" : "lazy"}
            sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
            className="browse-photo object-cover"
          />
        ) : (
          <>
            <span className="mk-ph-mark flex size-11 items-center justify-center rounded-full text-[20px] text-ink/50">
              ⌁
            </span>
            <span className="text-xs font-semibold text-ink/50">{t("sellerPhoto")}</span>
          </>
        )}
        <SaveStar
          initialSaved={listing.isFavorited}
          onToggle={onFavoriteToggle}
          listingId={listing.id}
          className="mk-save absolute end-[10px] top-[10px] rounded-full"
        />
        {listing.unavailable ? (
          <span className="mk-pill absolute start-[10px] top-[10px] rounded-full bg-danger px-2.5 py-[3px] text-[11px] font-semibold text-danger-ink">
            {t("notAvailable")}
          </span>
        ) : null}
        {/* Sample (demo) listings are always labelled, icon + text, never colour alone. */}
        {listing.isDemo && !listing.soldByDaam ? (
          <span
            data-slot="sample-badge"
            className="mk-pill absolute start-[10px] bottom-[10px] inline-flex items-center gap-1 rounded-full bg-paper px-2.5 py-[3px] text-[11px] font-semibold text-ink"
          >
            <FlaskConical aria-hidden className="size-3" />
            {t("sampleBadge")}
          </span>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col px-[15px] pt-[14px] pb-4">
        <Heading className="font-display text-xl font-bold tracking-[-0.4px]">
          <Link
            href={listing.href}
            prefetch={false}
            className="outline-none after:absolute after:inset-0 focus-visible:after:ring-2 focus-visible:after:ring-ring"
          >
            {listing.modelName}
          </Link>
        </Heading>
        <div className="mt-0.5 text-[13px] font-semibold text-slate">
          {/* Keeps "256GB" / "8/256GB" in order inside Urdu (RTL) text. */}
          <bdi dir="ltr">{listing.variantLabel}</bdi>
        </div>
        <div className="mt-[11px]">
          <bdi dir="ltr" className="mk-price text-[17px] font-semibold">
            {formatPKR(listing.pricePkr)}
          </bdi>
        </div>
        <div className="mt-[10px] flex flex-wrap gap-[6px]">
          <span
            className={cn(
              "mk-pill rounded-full px-2.5 py-[3px] text-[11px] font-semibold",
              approved ? "bg-success" : "bg-danger",
            )}
          >
            {pta(`status.${listing.ptaStatus}`)}
          </span>
          {listing.batteryHealth !== null ? (
            <span className="mk-pill mk-chip rounded-full bg-sand px-2.5 py-[3px] text-[11px] font-semibold">
              🔋 <bdi dir="ltr">{listing.batteryHealth}%</bdi>
            </span>
          ) : null}
        </div>
        <div className="mk-meta mt-auto flex items-center gap-[7px] pt-[11px] text-[12.5px] font-semibold text-slate">
          <span className="min-w-0 truncate">◉ {listing.city}</span>
          <span className="opacity-40">|</span>
          <span className="shrink-0">{condition(listing.condition)}</span>
        </div>
        {/* Chat / bid counts are illustrative sample data; real listings don't show invented numbers. */}
        {/* Zero counts are left out: "0 chats · 0 bids" reads as a dead listing. */}
        {listing.unavailable ||
        listing.soldByDaam ||
        !listing.isDemo ||
        (chats <= 0 && bids <= 0) ? null : (
          <div className="mt-[9px] flex items-center gap-3 text-[12px] font-semibold text-slate">
            {chats > 0 ? <span>💬 {t("chatsCount", { count: chats })}</span> : null}
            {bids > 0 ? <span>🔨 {t("bidsCount", { count: bids })}</span> : null}
          </div>
        )}
      </div>
    </article>
  );
}
