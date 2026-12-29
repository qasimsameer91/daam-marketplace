"use client";

import {
  ArrowLeft,
  BadgeCheck,
  Lock,
  Minus,
  PackageCheck,
  Plus,
  ShieldCheck,
  ShoppingCart,
  Trash2,
} from "lucide-react";
import { useTranslations } from "next-intl";
import type { CSSProperties, ReactNode } from "react";
import { toast } from "sonner";
import { CatalogImage } from "@/components/daam/catalog-image";
import { Skeleton } from "@/components/ui/skeleton";
import { useHydrated } from "@/hooks/use-hydrated";
import { useStoreCart } from "@/hooks/use-store-cart";
import { formatPKR } from "@/lib/domain/pricing";
import { Link } from "@/lib/i18n/navigation";
import {
  MAX_QTY,
  cartSummary,
  lineTotal,
  removeFromCart,
  restoreCartItem,
  setQty,
  type CartItem,
} from "@/lib/store/cart";
import { storeStagger } from "@/lib/store/motion";
import { splitVariant } from "@/lib/store/search";

/**
 * Cart: photo, name/variant, quantity stepper and line subtotal per phone; an order summary
 * (sticky on desktop) and a sticky checkout bar on phones. Checkout stays off until online
 * payment exists, and nothing here sends an order.
 */
export function StoreCartView({ suggestions }: { suggestions?: ReactNode }) {
  const t = useTranslations("DaamStore");
  const hydrated = useHydrated();
  const items = useStoreCart();

  if (!hydrated) return <CartSkeleton />;

  if (items.length === 0) {
    return (
      <>
        <h1 className="mb-6 font-display text-[clamp(28px,3.6vw,44px)] font-extrabold tracking-[-1px]">
          {t("cartTitle")}
        </h1>
        <div className="store-in flex flex-col items-center gap-4 border border-border bg-white px-6 py-12 text-center text-ink">
          <span className="grid size-16 place-items-center border border-border bg-lime">
            <ShoppingCart aria-hidden className="size-8" strokeWidth={1.6} />
          </span>
          <p className="font-display text-[22px] font-extrabold tracking-[-0.4px]">
            {t("cartEmpty")}
          </p>
          <p className="max-w-[420px] text-[14px] text-body">{t("cartEmptyHint")}</p>
          <Link
            href="/store"
            className="store-press inline-flex min-h-12 items-center border border-border bg-lime px-6 font-bold text-ink"
          >
            {t("continueShopping")}
          </Link>
        </div>
        {suggestions}
      </>
    );
  }

  const { count, subtotal } = cartSummary(items);

  return (
    <>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <h1 className="font-display text-[clamp(28px,3.6vw,44px)] leading-none font-extrabold tracking-[-1px]">
          {t("cartTitle")}{" "}
          <span className="align-middle font-sans text-[15px] font-semibold tracking-normal text-muted-foreground">
            ({t("itemsCount", { count })})
          </span>
        </h1>
        <Link
          href="/store"
          className="inline-flex min-h-11 items-center gap-1.5 text-[14px] font-semibold underline-offset-4 hover:underline"
        >
          <ArrowLeft aria-hidden className="size-4 rtl:-scale-x-100" />
          {t("keepShopping")}
        </Link>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(320px,1fr)] lg:items-start">
        <ul aria-label={t("cartItems")} className="flex flex-col gap-3">
          {items.map((item, n) => (
            <CartLine key={item.id} item={item} index={n} />
          ))}
        </ul>

        {/* Order summary: sticky beside the list on desktop. */}
        <aside
          aria-labelledby="cart-summary-title"
          style={storeStagger(1)}
          className="store-in flex flex-col gap-4 border border-border bg-white p-5 text-ink lg:sticky lg:top-24"
        >
          <h2 id="cart-summary-title" className="font-display text-[20px] font-extrabold">
            {t("orderSummary")}
          </h2>
          <dl className="flex flex-col gap-3 text-[15px]">
            <div className="flex justify-between gap-4">
              <dt>{t("subtotalItems", { count })}</dt>
              <dd className="font-mono font-bold">{formatPKR(subtotal)}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt>{t("delivery")}</dt>
              <dd className="text-end text-[14px] text-slate">{t("deliveryAtCheckout")}</dd>
            </div>
            <div className="flex items-baseline justify-between gap-4 border-t border-border pt-4">
              <dt className="text-[17px] font-extrabold">{t("totalBeforeDelivery")}</dt>
              <dd className="bg-lime px-2 py-0.5 font-mono text-[20px] font-extrabold">
                {formatPKR(subtotal)}
              </dd>
            </div>
          </dl>
          <CheckoutButton />
          <p className="text-[13px] text-slate">{t("checkoutSoon")}</p>
          <ul className="flex flex-col gap-2 border-t border-border pt-4 text-[13px] font-semibold">
            {[
              { Icon: PackageCheck, label: t("hlSealed") },
              { Icon: BadgeCheck, label: t("hlPta") },
              { Icon: ShieldCheck, label: t("hlSoldByDaam") },
            ].map(({ Icon, label }) => (
              <li key={label} className="flex items-center gap-2">
                <Icon aria-hidden className="size-4 shrink-0" />
                {label}
              </li>
            ))}
          </ul>
        </aside>
      </div>

      {/* Phones: total + checkout stay in reach, above the store bottom bar. */}
      <div
        role="region"
        aria-label={t("checkoutBar")}
        className="sticky bottom-[calc(4rem+env(safe-area-inset-bottom))] z-30 -mx-5 mt-6 flex items-center gap-3 border-t border-border bg-surface/95 px-5 py-3 backdrop-blur-md md:bottom-0 md:-mx-8 md:px-8 lg:hidden"
      >
        <div className="min-w-0 flex-1">
          <p className="text-[12px] text-muted-foreground">
            {t("totalBeforeDelivery")} · {t("itemsCount", { count })}
          </p>
          <p className="font-mono text-[19px] font-extrabold">{formatPKR(subtotal)}</p>
        </div>
        <CheckoutButton compact />
      </div>
    </>
  );
}

function CheckoutButton({ compact = false }: { compact?: boolean }) {
  const t = useTranslations("DaamStore");
  return (
    <button
      type="button"
      disabled
      title={t("checkoutSoonShort")}
      className={
        compact
          ? "inline-flex min-h-12 shrink-0 flex-col items-center justify-center border border-border bg-lime px-4 leading-tight font-bold text-ink disabled:cursor-not-allowed disabled:opacity-70"
          : "inline-flex min-h-12 items-center justify-center gap-2 border border-border bg-lime font-bold text-ink disabled:cursor-not-allowed disabled:opacity-60"
      }
    >
      {compact ? (
        <>
          <span className="inline-flex items-center gap-1.5 text-[14px]">
            <Lock aria-hidden className="size-3.5" />
            {t("checkout")}
          </span>
          <span className="text-[10px] font-semibold">{t("checkoutSoonShort")}</span>
        </>
      ) : (
        <>
          <Lock aria-hidden className="size-4" />
          {t("checkout")}
          <span className="sr-only">· {t("checkoutSoonShort")}</span>
        </>
      )}
    </button>
  );
}

function CartLine({ item, index }: { item: CartItem; index: number }) {
  const t = useTranslations("DaamStore");
  const split = splitVariant(item.name);
  const model = split.model;
  // A variant picked on the product page wins over one written in the name.
  const variant = item.variant ?? split.variant;

  function remove() {
    const removed = removeFromCart(item.id);
    if (!removed) return;
    toast(t("removedFromCart", { name: model }), {
      action: {
        label: t("undo"),
        onClick: () => restoreCartItem(removed.item, removed.index),
      },
    });
  }

  return (
    <li
      style={storeStagger(index)}
      className="store-in flex gap-3 border border-border bg-white p-3 text-ink sm:gap-4"
    >
      <Link
        href={item.href}
        tabIndex={-1}
        aria-hidden
        className="store-lift relative size-24 shrink-0 overflow-hidden border border-border bg-sand sm:size-28"
      >
        {item.image ? (
          <CatalogImage
            src={item.image}
            alt=""
            fill
            sizes="112px"
            className="store-photo object-cover"
          />
        ) : (
          <span className="grid size-full place-items-center text-[24px] text-ink/40">⌁</span>
        )}
      </Link>
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <Link
              href={item.href}
              className="font-display text-[16px] leading-tight font-bold hover:underline sm:text-[17px]"
            >
              {model}
            </Link>
            <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[12px]">
              {variant ? (
                <span className="border-[1.5px] border-border bg-sand px-1.5 py-px font-semibold">
                  <span className="sr-only">{t("cartVariant")}: </span>
                  <bdi dir="ltr">{variant}</bdi>
                </span>
              ) : null}
              {item.color ? (
                <span className="inline-flex items-center gap-1 border-[1.5px] border-border bg-sand px-1.5 py-px font-semibold">
                  <span
                    aria-hidden
                    className="cart-color-dot size-2.5 rounded-full"
                    style={
                      item.colorHex ? ({ "--dot": item.colorHex } as CSSProperties) : undefined
                    }
                  />
                  <span className="sr-only">{t("cartColor")}: </span>
                  <bdi>{item.color}</bdi>
                </span>
              ) : null}
              <span className="text-slate">{t("boxPackedNew")}</span>
            </div>
          </div>
          <div className="shrink-0 text-end">
            <p className="sr-only">{t("lineSubtotal")}</p>
            <p className="font-mono text-[16px] font-extrabold sm:text-[17px]">
              {formatPKR(lineTotal(item))}
            </p>
            {item.qty > 1 ? (
              <p className="font-mono text-[12px] text-slate">
                {t("eachPrice", { price: formatPKR(item.price) })}
              </p>
            ) : null}
          </div>
        </div>

        <div className="mt-auto flex flex-wrap items-center gap-2 pt-1">
          <div
            role="group"
            aria-label={t("qtyFor", { name: model })}
            className="inline-flex items-center border border-border"
          >
            <button
              type="button"
              aria-label={t("qtyLess")}
              onClick={() => setQty(item.id, item.qty - 1)}
              disabled={item.qty <= 1}
              className="store-press grid size-11 place-items-center hover:bg-sand disabled:opacity-35"
            >
              <Minus aria-hidden className="size-4" />
            </button>
            <output
              aria-live="polite"
              aria-label={t("qtyLabel")}
              className="grid h-11 min-w-10 place-items-center border-x border-border font-mono text-[15px] font-bold"
            >
              {item.qty}
            </output>
            <button
              type="button"
              aria-label={t("qtyMore")}
              onClick={() => setQty(item.id, item.qty + 1)}
              disabled={item.qty >= MAX_QTY}
              className="store-press grid size-11 place-items-center hover:bg-sand disabled:opacity-35"
            >
              <Plus aria-hidden className="size-4" />
            </button>
          </div>
          {item.qty >= MAX_QTY ? (
            <span className="text-[12px] text-slate">{t("maxQty", { max: MAX_QTY })}</span>
          ) : null}
          <button
            type="button"
            onClick={remove}
            aria-label={t("removeItem", { name: model })}
            className="ms-auto inline-flex min-h-11 items-center gap-1 px-2 text-[13px] font-semibold text-danger-ink underline-offset-4 hover:underline"
          >
            <Trash2 aria-hidden className="size-4" />
            {t("remove")}
          </button>
        </div>
      </div>
    </li>
  );
}

function CartSkeleton() {
  const t = useTranslations("Common");
  return (
    <div role="status" aria-label={t("loading")} aria-busy>
      <Skeleton className="mb-6 h-11 w-56 rounded-xl" />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(320px,1fr)]">
        <div className="flex flex-col gap-3">
          {[0, 1].map((i) => (
            <div key={i} className="flex gap-4 border border-border bg-white p-3">
              <Skeleton className="size-24 shrink-0 rounded-xl sm:size-28" />
              <div className="flex flex-1 flex-col gap-2">
                <Skeleton className="h-5 w-2/3 rounded-xl" />
                <Skeleton className="h-4 w-1/3 rounded-xl" />
                <Skeleton className="mt-auto h-11 w-36 rounded-xl" />
              </div>
            </div>
          ))}
        </div>
        <Skeleton className="h-72 rounded-xl" />
      </div>
    </div>
  );
}
