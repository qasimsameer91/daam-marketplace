"use client";
import type { ReactNode } from "react";
import { Check, Clock, ShoppingCart } from "lucide-react";
import { useTranslations } from "next-intl";
import { CatalogImage } from "@/components/daam/catalog-image";
import { CardPhoto } from "@/components/store/card-photo";
import { Link } from "@/lib/i18n/navigation";
import { storeReveal } from "@/lib/store/motion";
import { cn } from "@/lib/utils";

/** What any store card needs: a phone, a laptop or a PC part. */
export interface StoreCardItem {
  id: string;
  href: string;
  name: string;
  price: number;
  priceLabel: string;
  available: boolean;
  /** Not stocked yet: "Will be available soon" instead of "Not available". */
  comingSoon: boolean;
  /**
   * Card photo: `cardImage()` of the hero (a background-free cut-out when one exists), resolved
   * on the server. Product pages keep the original photos.
   */
  image: string | null;
  /** Second angle (original photo), shown on hover or a long press. */
  image2?: string | null;
}

/**
 * The Pakfon Store product card, shared by every section: photo, name, spec line, lime price,
 * Add to cart and Buy now. Out-of-stock items say so and can't be bought.
 */
export function StoreProductCard({
  item,
  index,
  specLine,
  inCart,
  onAdd,
  onBuy,
  placeholder = "⌁",
  extra,
}: {
  item: StoreCardItem;
  /** Position in the grid, for the staggered reveal. */
  index: number;
  specLine?: ReactNode;
  inCart: boolean;
  onAdd: (button: HTMLElement) => void;
  onBuy: () => void;
  /** Shown instead of a photo (a section icon); phones keep the quiet glyph. */
  placeholder?: ReactNode;
  /** Optional extra control under the buttons (the laptop / PC part compare toggle). */
  extra?: ReactNode;
}) {
  const t = useTranslations("DaamStore");
  const reveal = storeReveal(index);
  return (
    <article
      data-signature-card
      style={reveal.style}
      className={cn(
        "store-lift store-card flex flex-col border border-border bg-white text-ink",
        reveal.className,
        !item.available && !item.comingSoon && "opacity-70",
      )}
    >
      <Link
        href={item.href}
        prefetch={false}
        data-signature-image
        className="store-wipe relative flex aspect-[4/3] items-center justify-center overflow-hidden border-b border-border bg-sand text-[26px] text-ink/40 outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        {item.image ? (
          <CardPhoto
            src={item.image}
            alt={item.name}
            loading="lazy"
            sizes="(min-width: 1024px) 25vw, 50vw"
            className="store-photo object-cover"
          />
        ) : (
          placeholder
        )}
        {item.image && item.image2 ? (
          <CatalogImage
            src={item.image2}
            alt=""
            aria-hidden
            fill
            loading="lazy"
            sizes="(min-width: 1024px) 25vw, 50vw"
            className="store-photo-alt object-cover"
          />
        ) : null}
        {item.comingSoon ? (
          <span className="absolute start-[10px] top-[10px] inline-flex items-center gap-1 border-[1.5px] border-border bg-lime px-2 py-[3px] text-[11px] font-bold text-ink">
            <Clock aria-hidden className="size-3" />
            {t("comingSoon")}
          </span>
        ) : !item.available ? (
          <span className="absolute start-[10px] top-[10px] border-[1.5px] border-border bg-danger px-2 py-[3px] text-[11px] font-bold text-danger-ink">
            {t("notAvailable")}
          </span>
        ) : null}
      </Link>
      <div className="flex flex-1 flex-col px-[13px] pt-[12px] pb-[13px]">
        <Link
          href={item.href}
          prefetch={false}
          className="font-display text-[16px] leading-tight font-bold tracking-[-0.3px] outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
        >
          {item.name}
        </Link>
        {specLine}
        <div className="mt-[9px]">
          <span
            data-signature-price
            className="daam-shine-host inline-block bg-lime px-[7px] py-[3px] font-display text-[16px] font-bold"
          >
            {item.priceLabel}
          </span>
        </div>
        <div className="store-card-actions mt-auto flex gap-2 pt-[13px]">
          {item.available ? (
            <>
              <button
                type="button"
                onClick={(e) => onAdd(e.currentTarget)}
                disabled={inCart}
                className={cn(
                  "store-press inline-flex min-h-11 flex-1 items-center justify-center gap-1 border border-border text-[12px] font-bold disabled:opacity-60",
                  inCart ? "bg-success" : "bg-white",
                )}
              >
                {inCart ? (
                  <>
                    <Check aria-hidden className="size-[14px]" />
                    {t("inCart")}
                  </>
                ) : (
                  <>
                    <ShoppingCart aria-hidden className="size-[14px]" />
                    {t("addToCart")}
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={onBuy}
                className="store-press inline-flex min-h-11 flex-1 items-center justify-center border border-border bg-lime text-[12px] font-bold text-ink"
              >
                {t("buyNow")}
              </button>
            </>
          ) : item.comingSoon ? (
            <span className="inline-flex min-h-11 flex-1 items-center justify-center gap-1 border border-dashed border-border bg-sand px-2 text-center text-[12px] font-bold text-ink">
              <Clock aria-hidden className="size-[14px] shrink-0" />
              {t("availableSoon")}
            </span>
          ) : (
            <span className="inline-flex min-h-11 flex-1 items-center justify-center border border-border text-[12px] font-bold text-ink/40">
              {t("notAvailable")}
            </span>
          )}
        </div>
        {extra ? <div className="mt-2">{extra}</div> : null}
      </div>
    </article>
  );
}
