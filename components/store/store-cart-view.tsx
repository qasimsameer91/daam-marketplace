"use client";

import { Minus, Plus, ShoppingCart, Trash2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { CatalogImage } from "@/components/daam/catalog-image";
import { useHydrated } from "@/hooks/use-hydrated";
import { useStoreCart } from "@/hooks/use-store-cart";
import { formatPKR } from "@/lib/domain/pricing";
import { Link } from "@/lib/i18n/navigation";
import { cartCount, cartTotal, setQty } from "@/lib/store/cart";
import { storeStagger } from "@/lib/store/motion";

/** Cart: items, quantities and total. Checkout opens once online payment is connected. */
export function StoreCartView() {
  const t = useTranslations("DaamStore");
  const hydrated = useHydrated();
  const items = useStoreCart();

  if (!hydrated) {
    return (
      <div
        aria-busy
        className="h-64 animate-pulse border-2 border-ink/20 bg-sand motion-reduce:animate-none"
      />
    );
  }

  return (
    <>
      <h1 className="mb-6 font-display text-[clamp(28px,3.6vw,44px)] font-extrabold tracking-[-1px]">
        {t("cartTitle")}
      </h1>
      {items.length === 0 ? (
        <div className="store-in flex flex-col items-center gap-4 border-2 border-ink bg-white px-6 py-12 text-center">
          <ShoppingCart aria-hidden className="size-10" strokeWidth={1.5} />
          <p className="text-[16px] font-semibold">{t("cartEmpty")}</p>
          <Link
            href="/store"
            className="store-press inline-flex min-h-12 items-center border-2 border-ink bg-lime px-6 font-bold text-ink"
          >
            {t("continueShopping")}
          </Link>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
          <ul className="flex flex-col gap-3">
            {items.map((i, n) => (
              <li
                key={i.id}
                style={storeStagger(n)}
                className="store-in flex gap-4 border-2 border-ink bg-white p-3"
              >
                <Link
                  href={i.href}
                  className="relative size-24 shrink-0 border-2 border-ink bg-sand"
                >
                  {i.image ? (
                    <CatalogImage
                      src={i.image}
                      alt={i.name}
                      fill
                      sizes="96px"
                      className="object-cover"
                    />
                  ) : null}
                </Link>
                <div className="flex min-w-0 flex-1 flex-col gap-2">
                  <Link
                    href={i.href}
                    className="font-display text-[16px] leading-tight font-bold hover:underline"
                  >
                    {i.name}
                  </Link>
                  <span className="font-mono text-[15px] font-bold">{formatPKR(i.price)}</span>
                  <div className="mt-auto flex items-center gap-2">
                    <button
                      type="button"
                      aria-label={t("qtyLess")}
                      onClick={() => setQty(i.id, i.qty - 1)}
                      className="store-press grid size-11 place-items-center border-2 border-ink bg-white"
                    >
                      <Minus aria-hidden className="size-4" />
                    </button>
                    <span className="min-w-6 text-center font-mono font-bold" aria-live="polite">
                      {i.qty}
                    </span>
                    <button
                      type="button"
                      aria-label={t("qtyMore")}
                      onClick={() => setQty(i.id, i.qty + 1)}
                      disabled={i.qty >= 5}
                      className="store-press grid size-11 place-items-center border-2 border-ink bg-white disabled:opacity-40"
                    >
                      <Plus aria-hidden className="size-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setQty(i.id, 0)}
                      className="ms-auto inline-flex min-h-11 items-center gap-1 px-2 text-[13px] font-semibold text-danger"
                    >
                      <Trash2 aria-hidden className="size-4" />
                      {t("remove")}
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
          <aside
            style={storeStagger(1)}
            className="store-in flex flex-col gap-4 self-start border-2 border-ink bg-white p-5"
          >
            <div className="flex justify-between text-[15px]">
              <span>{t("itemsCount", { count: cartCount(items) })}</span>
              <span className="font-mono font-bold">{formatPKR(cartTotal(items))}</span>
            </div>
            <div className="flex justify-between border-t-2 border-ink pt-4 text-[18px] font-extrabold">
              <span>{t("cartTotal")}</span>
              <span className="font-mono">{formatPKR(cartTotal(items))}</span>
            </div>
            <button
              type="button"
              disabled
              className="min-h-12 border-2 border-ink bg-lime font-bold text-ink disabled:opacity-60"
            >
              {t("checkout")}
            </button>
            <p className="text-[13px] text-muted-foreground">{t("checkoutSoon")}</p>
          </aside>
        </div>
      )}
    </>
  );
}
