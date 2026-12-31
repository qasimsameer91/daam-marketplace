"use client";

import { Check, Clock, CreditCard, ShoppingCart } from "lucide-react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { useAddToCartSignature } from "@/hooks/use-add-to-cart-signature";
import { useStoreCart } from "@/hooks/use-store-cart";
import { Link, useRouter } from "@/lib/i18n/navigation";
import { addToCart, type CartItem } from "@/lib/store/cart";
import { cardGatewayReady } from "@/lib/store/checkout";
import { cn } from "@/lib/utils";

/**
 * Buy / Add-to-cart for one Pakfon Store phone. Buy now adds it and opens checkout (no flight:
 * the page changes straight away). Add to cart plays the Pakfon signature; the product page wraps
 * the gallery and this box in `data-signature-card`.
 */
export function StoreBuyBox({
  item,
  available,
  comingSoon,
  variantPriceSoon = false,
}: {
  item: Omit<CartItem, "qty">;
  available: boolean;
  comingSoon: boolean;
  /** The picked variant has no store price yet: show that instead of the buy buttons. */
  variantPriceSoon?: boolean;
}) {
  const t = useTranslations("DaamStore");
  const router = useRouter();
  const inCart = useStoreCart().some((i) => i.id === item.id);
  const signature = useAddToCartSignature();

  if (available && variantPriceSoon) {
    // Add to cart stays off until this variant has a store price.
    return (
      <div className="flex gap-3">
        <button
          type="button"
          disabled
          className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 border border-border bg-white text-[15px] font-bold disabled:cursor-not-allowed disabled:opacity-50"
        >
          <ShoppingCart aria-hidden className="size-4" />
          {t("addToCart")}
        </button>
        <button
          type="button"
          disabled
          className="inline-flex min-h-12 flex-1 items-center justify-center border border-border bg-lime text-[15px] font-bold text-ink disabled:cursor-not-allowed disabled:opacity-50"
        >
          {t("buyNow")}
        </button>
      </div>
    );
  }

  if (!available) {
    return (
      <div
        className={cn(
          "inline-flex min-h-12 items-center justify-center gap-2 border px-4 text-[15px] font-bold",
          comingSoon ? "border-dashed border-border bg-sand text-ink" : "border-border text-ink/50",
        )}
      >
        {comingSoon ? <Clock aria-hidden className="size-4" /> : null}
        {comingSoon ? t("availableSoon") : t("notAvailable")}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex gap-3">
        {inCart ? (
          <Link
            href="/store/cart"
            className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 border border-border bg-success text-[15px] font-bold"
          >
            <Check aria-hidden className="size-4" />
            {t("inCart")}
          </Link>
        ) : (
          <button
            type="button"
            onClick={(e) =>
              // Pakfon signature: the gallery photo flies into the cart, the price shines.
              signature(e.currentTarget, () => {
                addToCart(item);
                toast.success(t("addedToCart"));
              })
            }
            className="store-press inline-flex min-h-12 flex-1 items-center justify-center gap-2 border border-border bg-white text-[15px] font-bold hover:bg-sand"
          >
            <ShoppingCart aria-hidden className="size-4" />
            {t("addToCart")}
          </button>
        )}
        <button
          type="button"
          onClick={() => {
            addToCart(item);
            router.push("/store/checkout");
          }}
          className="store-press inline-flex min-h-12 flex-1 items-center justify-center border border-border bg-lime text-[15px] font-bold text-ink"
        >
          {t("buyNow")}
        </button>
      </div>
      {/* Card payment is not connected yet (NEXT_PUBLIC_CARD_GATEWAY unset): say so here, so the
          page matches the checkout and the product's structured data (no live offer). */}
      {cardGatewayReady() ? null : (
        <p role="note" className="flex items-start gap-2 text-[13px] text-muted-foreground">
          <CreditCard aria-hidden className="mt-0.5 size-4 shrink-0" />
          {t("ordersSoon")}
        </p>
      )}
    </div>
  );
}
