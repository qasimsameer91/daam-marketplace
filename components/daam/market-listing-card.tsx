"use client";

import { useState, type CSSProperties } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/lib/i18n/navigation";
import { cn } from "@/lib/utils";

export type MarketCard = {
  href: string;
  name: string;
  storage: string;
  price: string;
  city: string;
  condition: string;
  badge: string;
  pta: string;
  ptaApproved: boolean;
  battery: string;
  id: string;
};

export function MarketListingCard({
  card,
  className,
  style,
}: {
  card: MarketCard;
  /** Entrance/reveal class from lib/browse/motion. */
  className?: string;
  style?: CSSProperties;
}) {
  const t = useTranslations("DaamHome");
  const [saved, setSaved] = useState(false);
  // Bumped on each tap so the star glyph re-mounts and bounces (not on first render).
  const [taps, setTaps] = useState(0);

  return (
    <Link
      href={card.href}
      prefetch={false}
      style={style}
      className={cn(
        "mk-card browse-lift group flex flex-col bg-white hover:shadow-lift reduced-motion:hover:shadow-none",
        className,
      )}
    >
      <div className="mk-ph relative flex aspect-square flex-col items-center justify-center gap-2 overflow-hidden bg-sand">
        <span className="mk-ph-mark browse-photo flex size-12 items-center justify-center rounded-full text-[22px] text-ink/50">
          ⌁
        </span>
        <span className="text-xs font-semibold tracking-wide text-ink/50">{t("sellerPhoto")}</span>
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            setSaved((v) => !v);
            setTaps((n) => n + 1);
          }}
          aria-pressed={saved}
          aria-label={card.name}
          className={cn(
            "mk-save browse-press absolute end-[10px] top-[10px] flex size-[34px] items-center justify-center rounded-full text-base text-ink",
            saved ? "bg-lime" : "bg-paper/90",
          )}
        >
          <span key={taps} className={taps > 0 ? "browse-star-pop" : undefined}>
            {saved ? "★" : "☆"}
          </span>
        </button>
        <span className="mk-pill mk-tag absolute start-[10px] top-[10px] rounded-full bg-paper px-2.5 py-[3px] text-[11px] font-semibold">
          {card.badge}
        </span>
      </div>
      <div className="px-[15px] pt-[14px] pb-4">
        <div className="font-display text-[19px] font-bold tracking-[-0.4px]">{card.name}</div>
        <div className="mt-0.5 text-[13px] font-semibold text-slate">
          {/* Keeps "256 GB" in order inside Urdu (RTL) text. */}
          <bdi dir="ltr">{card.storage}</bdi>
        </div>
        <div className="mt-3">
          <bdi dir="ltr" className="mk-price text-[17px] font-semibold">
            {card.price}
          </bdi>
        </div>
        <div className="mt-[10px] flex flex-wrap gap-[6px]">
          <span
            className={cn(
              "mk-pill rounded-full px-2.5 py-[3px] text-[11px] font-semibold",
              card.ptaApproved ? "bg-success" : "bg-danger",
            )}
          >
            {card.pta}
          </span>
          <span className="mk-pill mk-chip rounded-full bg-sand px-2.5 py-[3px] text-[11px] font-semibold">
            🔋 <bdi dir="ltr">{card.battery}</bdi>
          </span>
        </div>
        <div className="mk-meta mt-[11px] flex items-center gap-[7px] pt-[11px] text-[12.5px] font-semibold text-slate">
          <span>◉ {card.city}</span>
          <span className="opacity-40">|</span>
          <span>{card.condition}</span>
        </div>
      </div>
    </Link>
  );
}
