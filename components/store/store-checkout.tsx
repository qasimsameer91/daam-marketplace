"use client";

import { ArrowLeft, ArrowRight, CreditCard, Gift, Lock, ShieldCheck } from "lucide-react";
import { useTranslations } from "next-intl";
import { useId, useState, type FormEvent } from "react";
import { CardPhoto } from "@/components/store/card-photo";
import { CheckoutGift } from "@/components/store/checkout-gift";
import { Skeleton } from "@/components/ui/skeleton";
import { useHydrated } from "@/hooks/use-hydrated";
import { useStoreCart } from "@/hooks/use-store-cart";
import { useAccountSession } from "@/lib/auth/account-session";
import { formatPKR } from "@/lib/domain/pricing";
import { Link } from "@/lib/i18n/navigation";
import { cartSummary, lineTotal } from "@/lib/store/cart";
import {
  EMPTY_CHECKOUT,
  cardGatewayReady,
  validateCheckout,
  type CheckoutDetails,
  type CheckoutErrors,
  type CheckoutField,
} from "@/lib/store/checkout";
import {
  EMPTY_GIFT,
  GIFT_WRAP_PRICE_PKR,
  isCaseLine,
  validateGift,
  type GiftErrors,
  type GiftState,
} from "@/lib/store/gift";
import { buildOrderDraft, orderSummaryOf, saveOrderSummary } from "@/lib/store/order";

/**
 * Card-only checkout: the order, then "Pay by card" (the card itself is typed on the
 * gateway's own secure page, never here), then the buyer's own name, phone, email and
 * delivery address. No gateway is connected yet, so Pay stops before anything is sent
 * and tells the buyer that card payment opens soon. Nothing is stored or charged.
 */
export function StoreCheckout() {
  const t = useTranslations("DaamStore.checkoutPage");
  const hydrated = useHydrated();
  const items = useStoreCart();
  const [details, setDetails] = useState<CheckoutDetails>(EMPTY_CHECKOUT);
  const session = useAccountSession();
  const [prefilled, setPrefilled] = useState(false);
  // Signed-in buyers: start with their account's email and name (they can still change them).
  if (!prefilled && session.status === "signed_in") {
    setPrefilled(true);
    setDetails((d) => ({
      ...d,
      email: d.email || session.email || "",
      fullName: d.fullName || session.displayName || "",
    }));
  }
  const [errors, setErrors] = useState<CheckoutErrors>({});
  const [notice, setNotice] = useState<string | null>(null);
  const [gift, setGift] = useState<GiftState>(EMPTY_GIFT);
  const [giftErrors, setGiftErrors] = useState<GiftErrors>({});
  const [orderSaved, setOrderSaved] = useState(false);
  const tg = useTranslations("StoreGift");
  const ready = cardGatewayReady();

  if (!hydrated) {
    return (
      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
        <Skeleton className="h-[520px] rounded-[28px]" />
        <Skeleton className="h-[320px] rounded-[28px]" />
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="ap-co-panel flex flex-col items-start gap-4">
        <h1 className="ap-co-title">{t("title")}</h1>
        <p className="text-[17px] text-[#6e6e73]">{t("empty")}</p>
        <Link href="/store" className="ap-co-pay">
          {t("browse")}
        </Link>
      </div>
    );
  }

  const { count, subtotal } = cartSummary(items);
  // Gift packing is free until the owner sets GIFT_WRAP_PRICE_PKR.
  const giftWrap = gift.enabled ? GIFT_WRAP_PRICE_PKR : 0;
  const total = subtotal + giftWrap;
  const hasCase = items.some(isCaseLine);

  function changeGift(patch: Partial<GiftState>) {
    setGift((g) => ({ ...g, ...patch }));
    setOrderSaved(false);
    if (patch.message !== undefined && giftErrors.message) {
      setGiftErrors((e) => ({ ...e, message: undefined }));
    }
    if (patch.recipient !== undefined && giftErrors.recipient) {
      setGiftErrors((e) => ({ ...e, recipient: undefined }));
    }
  }

  function set(field: CheckoutField, value: string) {
    setDetails((d) => ({ ...d, [field]: value }));
    if (errors[field]) setErrors((e) => ({ ...e, [field]: undefined }));
  }

  function submit(e: FormEvent) {
    e.preventDefault();
    const found = validateCheckout(details);
    setErrors(found);
    const foundGift = validateGift(gift);
    setGiftErrors(foundGift);
    const first = Object.keys(found)[0];
    const firstGift = Object.keys(foundGift)[0];
    if (first || firstGift) {
      setNotice(null);
      setOrderSaved(false);
      document.getElementById(first ? `co-${first}` : `co-gift-${firstGift}`)?.focus();
      return;
    }
    // No card gateway yet: stop here. Nothing is sent to a server or charged. A contact-free
    // summary (lines, totals, gift) stays in this tab so the buyer can see the order + gift card.
    const order = buildOrderDraft(details, items, gift);
    setOrderSaved(order.ok && saveOrderSummary(orderSummaryOf(order.data)));
    setNotice(ready ? t("redirecting") : t("notOpen"));
  }

  return (
    <form
      noValidate
      onSubmit={submit}
      className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 lg:grid-cols-[minmax(0,1fr)_380px]"
    >
      <div className="flex flex-col gap-6">
        <div>
          <Link
            href="/store/cart"
            className="inline-flex min-h-11 items-center gap-1.5 text-[15px] text-[#0066cc]"
          >
            <ArrowLeft aria-hidden className="size-4 rtl:rotate-180" />
            {t("backToCart")}
          </Link>
          <h1 className="ap-co-title mt-2">{t("title")}</h1>
        </div>

        {/* 1. Payment: card only. */}
        <section aria-labelledby="co-pay-title" className="ap-co-panel">
          <h2 id="co-pay-title" className="ap-co-h2">
            <span className="ap-co-step">1</span>
            {t("payTitle")}
          </h2>
          <div className="ap-co-card" aria-current="true">
            <CreditCard aria-hidden className="size-6 shrink-0" strokeWidth={1.6} />
            <div className="min-w-0">
              <p className="font-semibold">{t("cardOnly")}</p>
              <p className="text-[14px] text-[#6e6e73]">{t("cardHow")}</p>
            </div>
          </div>
          <p className="mt-3 flex items-center gap-2 text-[13px] text-[#6e6e73]">
            <Lock aria-hidden className="size-3.5" />
            {t("cardSafe")}
          </p>
        </section>

        {/* 2. The buyer's own details. */}
        <section aria-labelledby="co-details-title" className="ap-co-panel">
          <h2 id="co-details-title" className="ap-co-h2">
            <span className="ap-co-step">2</span>
            {t("detailsTitle")}
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              id="fullName"
              label={t("fullName")}
              autoComplete="name"
              value={details.fullName}
              error={errors.fullName}
              onChange={set}
              className="sm:col-span-2"
            />
            <Field
              id="phone"
              label={t("phone")}
              hint={t("phoneHint")}
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              value={details.phone}
              error={errors.phone}
              onChange={set}
              ltr
            />
            <Field
              id="email"
              label={t("email")}
              hint={t("emailHint")}
              type="email"
              inputMode="email"
              autoComplete="email"
              value={details.email}
              error={errors.email}
              onChange={set}
              ltr
            />
            <Field
              id="city"
              label={t("city")}
              autoComplete="address-level2"
              value={details.city}
              error={errors.city}
              onChange={set}
              className="sm:col-span-2"
            />
            <Field
              id="address"
              label={t("address")}
              hint={t("addressHint")}
              autoComplete="street-address"
              value={details.address}
              error={errors.address}
              onChange={set}
              multiline
              className="sm:col-span-2"
            />
            <Field
              id="notes"
              label={t("notes")}
              value={details.notes}
              error={errors.notes}
              onChange={set}
              optional
              multiline
              className="sm:col-span-2"
            />
          </div>
        </section>

        {/* 3. Gift (optional, free). */}
        <CheckoutGift gift={gift} errors={giftErrors} highlight={hasCase} onChange={changeGift} />
      </div>

      {/* Order summary + Pay. */}
      <aside
        aria-labelledby="co-summary-title"
        className="ap-co-panel flex flex-col gap-4 lg:sticky lg:top-28"
      >
        <h2 id="co-summary-title" className="ap-co-h2">
          {t("summary")}
        </h2>
        <ul className="flex flex-col gap-3">
          {items.map((item) => (
            <li key={item.id} className="flex items-center gap-3">
              <span className="relative size-14 shrink-0 overflow-hidden rounded-2xl bg-white">
                {item.image ? (
                  <CardPhoto src={item.image} alt="" sizes="56px" className="object-cover" />
                ) : null}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[15px] font-semibold">{item.name}</span>
                <span className="block text-[13px] text-[#6e6e73]">
                  {[item.color, item.variant].filter(Boolean).join(" · ")}
                  {item.qty > 1 ? ` · ×${item.qty}` : ""}
                </span>
              </span>
              <bdi dir="ltr" className="shrink-0 text-[15px] font-semibold">
                {formatPKR(lineTotal(item))}
              </bdi>
            </li>
          ))}
        </ul>
        <dl className="flex flex-col gap-2 border-t border-black/10 pt-4 text-[15px]">
          <div className="flex justify-between gap-4">
            <dt>{t("subtotal", { count })}</dt>
            <dd>
              <bdi dir="ltr">{formatPKR(subtotal)}</bdi>
            </dd>
          </div>
          {gift.enabled ? (
            <div className="flex justify-between gap-4">
              <dt className="flex items-center gap-1.5">
                <Gift aria-hidden className="size-4" />
                {tg("wrapLine")}
              </dt>
              <dd>{giftWrap > 0 ? <bdi dir="ltr">{formatPKR(giftWrap)}</bdi> : tg("wrapFree")}</dd>
            </div>
          ) : null}
          <div className="flex justify-between gap-4">
            <dt>{t("delivery")}</dt>
            <dd className="text-[#6e6e73]">{t("deliveryNote")}</dd>
          </div>
          <div className="flex items-baseline justify-between gap-4 border-t border-black/10 pt-3">
            <dt className="text-[17px] font-semibold">{t("total")}</dt>
            <dd className="text-[22px] font-semibold">
              <bdi dir="ltr">{formatPKR(total)}</bdi>
            </dd>
          </div>
        </dl>
        <button type="submit" className="ap-co-pay">
          <Lock aria-hidden className="size-4" />
          {t("pay", { amount: formatPKR(total) })}
        </button>
        <p role="status" aria-live="polite" className="text-[14px] text-[#bf4800] empty:hidden">
          {notice}
        </p>
        {notice && orderSaved ? (
          <Link
            href="/store/checkout/order"
            className="inline-flex min-h-11 items-center gap-1.5 text-[15px] font-semibold text-plum underline underline-offset-4"
          >
            {tg("seeOrder")}
            <ArrowRight aria-hidden className="size-4 rtl:rotate-180" />
          </Link>
        ) : null}
        <p className="flex items-start gap-2 text-[13px] text-[#6e6e73]">
          <ShieldCheck aria-hidden className="mt-0.5 size-4 shrink-0" />
          {t("noCod")}
        </p>
      </aside>
    </form>
  );
}

function Field({
  id,
  label,
  hint,
  value,
  error,
  onChange,
  type = "text",
  inputMode,
  autoComplete,
  multiline = false,
  optional = false,
  ltr = false,
  className,
}: {
  id: CheckoutField;
  label: string;
  hint?: string;
  value: string;
  error?: "required" | "invalid";
  onChange: (field: CheckoutField, value: string) => void;
  type?: string;
  inputMode?: "tel" | "email" | "text";
  autoComplete?: string;
  multiline?: boolean;
  optional?: boolean;
  ltr?: boolean;
  className?: string;
}) {
  const t = useTranslations("DaamStore.checkoutPage");
  const hintId = useId();
  const errId = useId();
  const describedBy =
    [hint ? hintId : null, error ? errId : null].filter(Boolean).join(" ") || undefined;
  const common = {
    id: `co-${id}`,
    name: id,
    value,
    autoComplete,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": describedBy,
    required: !optional,
    className: "ap-co-input",
    dir: ltr ? "ltr" : undefined,
  } as const;
  return (
    <div className={className}>
      <label htmlFor={`co-${id}`} className="mb-1.5 block text-[14px] font-semibold">
        {label}
        {optional ? <span className="font-normal text-[#6e6e73]"> · {t("optional")}</span> : null}
      </label>
      {multiline ? (
        <textarea
          {...common}
          rows={3}
          maxLength={300}
          onChange={(e) => onChange(id, e.target.value)}
        />
      ) : (
        <input
          {...common}
          type={type}
          inputMode={inputMode}
          maxLength={120}
          onChange={(e) => onChange(id, e.target.value)}
        />
      )}
      {hint ? (
        <p id={hintId} className="mt-1 text-[13px] text-[#6e6e73]">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={errId} className="mt-1 text-[13px] text-[#d70015]">
          {t(`err.${id}.${error}` as "err.fullName.required")}
        </p>
      ) : null}
    </div>
  );
}
