"use client";

import { Check, Clock, ShoppingCart } from "lucide-react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { useStoreCart } from "@/hooks/use-store-cart";
import { Link, useRouter } from "@/lib/i18n/navigation";
import { addToCart, type CartItem } from "@/lib/store/cart";
import { cn } from "@/lib/utils";

/** Buy / Add-to-cart for one Daam Store phone. Buy now adds it and opens the cart. */
export function StoreBuyBox({
  item,
  available,
  comingSoon,
}: {
  item: Omit<CartItem, "qty">;
  available: boolean;
  comingSoon: boolean;
}) {
  const t = useTranslations("DaamStore");
  const router = useRouter();
  const inCart = useStoreCart().some((i) => i.id === item.id);

  if (!available) {
    return (
      <div
        className={cn(
          "inline-flex min-h-12 items-center justify-center gap-2 border-2 px-4 text-[15px] font-bold",
          comingSoon ? "border-dashed border-ink bg-sand text-ink" : "border-ink/30 text-ink/50",
        )}
      >
        {comingSoon ? <Clock aria-hidden className="size-4" /> : null}
        {comingSoon ? t("availableSoon") : t("notAvailable")}
      </div>
    );
  }

  return (
    <div className="flex gap-3">
      {inCart ? (
        <Link
          href="/store/cart"
          className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 border-2 border-ink bg-success text-[15px] font-bold"
        >
          <Check aria-hidden className="size-4" />
          {t("inCart")}
        </Link>
      ) : (
        <button
          type="button"
          onClick={() => {
            addToCart(item);
            toast.success(t("addedToCart"));
          }}
          className="store-press inline-flex min-h-12 flex-1 items-center justify-center gap-2 border-2 border-ink bg-white text-[15px] font-bold hover:bg-sand"
        >
          <ShoppingCart aria-hidden className="size-4" />
          {t("addToCart")}
        </button>
      )}
      <button
        type="button"
        onClick={() => {
          addToCart(item);
          router.push("/store/cart");
        }}
        className="store-press inline-flex min-h-12 flex-1 items-center justify-center border-2 border-ink bg-lime text-[15px] font-bold text-ink"
      >
        {t("buyNow")}
      </button>
    </div>
  );
}
