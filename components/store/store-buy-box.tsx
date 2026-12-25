"use client";

import { Check, Clock, ShoppingCart } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { toast } from "sonner";
import { readCart, writeCart } from "@/lib/store/cart";
import { cn } from "@/lib/utils";

/** Buy / Add-to-cart for one Daam Store phone. Same cart as the store grid. */
export function StoreBuyBox({
  id,
  available,
  comingSoon,
}: {
  id: string;
  available: boolean;
  comingSoon: boolean;
}) {
  const t = useTranslations("DaamStore");
  const [cart, setCart] = useState<string[]>(() => readCart());
  const inCart = cart.includes(id);

  function add(silent: boolean) {
    setCart((prev) => {
      if (prev.includes(id)) return prev;
      const next = [...prev, id];
      writeCart(next);
      return next;
    });
    toast.success(silent ? t("orderPlaced") : t("addedToCart"));
  }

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
      <button
        type="button"
        onClick={() => add(false)}
        disabled={inCart}
        className={cn(
          "inline-flex min-h-12 flex-1 items-center justify-center gap-2 border-2 border-ink text-[15px] font-bold disabled:opacity-70",
          inCart ? "bg-success" : "bg-white hover:bg-sand",
        )}
      >
        {inCart ? (
          <Check aria-hidden className="size-4" />
        ) : (
          <ShoppingCart aria-hidden className="size-4" />
        )}
        {inCart ? t("inCart") : t("addToCart")}
      </button>
      <button
        type="button"
        onClick={() => add(true)}
        className="inline-flex min-h-12 flex-1 items-center justify-center border-2 border-ink bg-lime text-[15px] font-bold text-ink"
      >
        {t("buyNow")}
      </button>
    </div>
  );
}
