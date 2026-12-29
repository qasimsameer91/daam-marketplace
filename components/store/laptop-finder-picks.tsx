"use client";

import { Check, Laptop } from "lucide-react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { CardSpecLine } from "@/components/store/card-spec-line";
import { StoreProductCard, type StoreCardItem } from "@/components/store/store-product-card";
import { useAddToCartSignature } from "@/hooks/use-add-to-cart-signature";
import { useStoreCart } from "@/hooks/use-store-cart";
import { useRouter } from "@/lib/i18n/navigation";
import { addToCart } from "@/lib/store/cart";

/** A finder pick as the card needs it, with its one plain reason already in words. */
export interface LaptopFinderPickItem extends StoreCardItem {
  specs: string[];
  reason: string;
}

/**
 * The finder's picks on the shared store card: same photo slot, price, Add to cart and Buy now
 * as the laptops grid, plus a rank label and the reason for the pick.
 */
export function LaptopFinderPicks({ picks }: { picks: LaptopFinderPickItem[] }) {
  const t = useTranslations("LaptopFinder");
  const ds = useTranslations("DaamStore");
  const router = useRouter();
  const cart = useStoreCart();
  const signature = useAddToCartSignature();

  const add = (item: LaptopFinderPickItem, silent = false) => {
    addToCart({
      id: item.id,
      name: item.name,
      price: item.price,
      image: item.image,
      href: item.href,
    });
    if (!silent) toast.success(ds("addedToCart"));
  };

  return (
    <ol className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-5">
      {picks.map((item, i) => (
        <li key={item.id} className="flex flex-col gap-2 [&>article]:flex-1">
          <p
            className={
              i === 0
                ? "inline-flex min-h-7 items-center self-start rounded-full bg-lime px-3 text-[12px] font-bold text-ink"
                : "inline-flex min-h-7 items-center self-start text-[12px] font-semibold text-slate"
            }
          >
            {i === 0 ? t("bestPick") : t("pickN", { n: i + 1 })}
          </p>
          <StoreProductCard
            item={item}
            index={i}
            placeholder={<Laptop aria-hidden className="size-14" strokeWidth={1.2} />}
            specLine={
              <>
                <p className="mt-2 flex gap-1.5 text-[13px] leading-snug font-semibold text-ink">
                  <Check aria-hidden className="mt-0.5 size-3.5 shrink-0" />
                  <span>{item.reason}</span>
                </p>
                <CardSpecLine values={item.specs} className="mt-1" />
              </>
            }
            inCart={cart.some((c) => c.id === item.id)}
            onAdd={(button) => signature(button, () => add(item))}
            onBuy={() => {
              add(item, true);
              router.push("/store/cart");
            }}
          />
        </li>
      ))}
    </ol>
  );
}
