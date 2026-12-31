"use client";

import { AlertTriangle, ArrowLeft, Clock, Download, Eye, EyeOff, PackageOpen } from "lucide-react";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { useMemo, useState } from "react";
import { GiftBadge } from "@/components/store/gift-badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useHydrated } from "@/hooks/use-hydrated";
import { formatPKR } from "@/lib/domain/pricing";
import { Link } from "@/lib/i18n/navigation";
import { cardGatewayReady } from "@/lib/store/checkout";
import { giftCardLanguage, textDirection, type GiftDetails } from "@/lib/store/gift";
import { buildGiftCardSvg, giftCardFileName } from "@/lib/store/gift-card-svg";
import { giftCardBackground } from "@/lib/store/gift-cards";
import { readOrderSummary } from "@/lib/store/order";

/**
 * The buyer's order as kept in this browser tab after Pay (no orders table or card gateway
 * yet): status, lines and totals, and, for gifts, the "Gift" badge, the card message (plain
 * text) and a "Download gift card" button that saves the printable A6 SVG.
 */
export function StoreOrderView() {
  const t = useTranslations("StoreGift.orderPage");
  const hydrated = useHydrated();
  const stored = useMemo(() => (hydrated ? readOrderSummary() : null), [hydrated]);

  if (!stored) {
    return (
      <div className="flex flex-col gap-6" aria-busy="true">
        <span className="sr-only">{t("loading")}</span>
        <Skeleton className="h-12 w-56 rounded-[14px]" />
        <Skeleton className="h-[220px] rounded-[28px]" />
        <Skeleton className="h-[320px] rounded-[28px]" />
      </div>
    );
  }

  if (stored.kind !== "ok") {
    const invalid = stored.kind === "invalid";
    const Icon = invalid ? AlertTriangle : PackageOpen;
    return (
      <div
        className="ap-co-panel flex flex-col items-start gap-4"
        role={invalid ? "alert" : undefined}
      >
        <Icon aria-hidden className="size-8 text-plum" />
        <h1 className="ap-co-title">{invalid ? t("errorTitle") : t("emptyTitle")}</h1>
        <p className="text-[17px] text-muted-foreground">
          {invalid ? t("errorBody") : t("emptyBody")}
        </p>
        <Link href={invalid ? "/store/checkout" : "/store"} className="ap-co-pay">
          {invalid ? t("backToCheckout") : t("backToStore")}
        </Link>
      </div>
    );
  }

  const order = stored.order;
  const hidePrices = order.gift?.hidePrices ?? false;

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 lg:grid-cols-[minmax(0,1fr)_400px]">
      <div className="flex flex-col gap-6">
        <div>
          <Link
            href="/store/checkout"
            className="inline-flex min-h-11 items-center gap-1.5 text-[15px] text-plum"
          >
            <ArrowLeft aria-hidden className="size-4 rtl:rotate-180" />
            {t("backToCheckout")}
          </Link>
          <div className="mt-2 flex flex-wrap items-center gap-3">
            <h1 className="ap-co-title">{t("title")}</h1>
            {order.gift ? <GiftBadge /> : null}
          </div>
          <p className="mt-3 flex items-start gap-2 text-[15px]">
            <Clock aria-hidden className="mt-0.5 size-4 shrink-0" />
            {cardGatewayReady() ? t("statusWaiting") : t("statusNotOpen")}
          </p>
        </div>

        <section aria-labelledby="order-items-title" className="ap-co-panel">
          <h2 id="order-items-title" className="ap-co-h2">
            {t("items")}
          </h2>
          <ul className="flex flex-col gap-3">
            {order.lines.map((line) => (
              <li key={line.id} className="flex items-center gap-3">
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[15px] font-semibold">{line.name}</span>
                  <span className="block text-[13px] text-muted-foreground">
                    {[line.color, line.variant].filter(Boolean).join(" · ")}
                    {line.qty > 1 ? ` · ×${line.qty}` : ""}
                  </span>
                </span>
                <bdi dir="ltr" className="shrink-0 font-mono text-[15px] font-semibold">
                  {formatPKR(line.price * line.qty)}
                </bdi>
              </li>
            ))}
          </ul>
          <dl className="mt-4 flex flex-col gap-2 border-t border-border pt-4 text-[15px]">
            <div className="flex justify-between gap-4">
              <dt>{t("subtotal")}</dt>
              <dd>
                <bdi dir="ltr" className="font-mono">
                  {formatPKR(order.subtotal)}
                </bdi>
              </dd>
            </div>
            {order.gift ? <GiftWrapRow amount={order.giftWrap} /> : null}
            <div className="flex items-baseline justify-between gap-4 border-t border-border pt-3">
              <dt className="text-[17px] font-semibold">{t("total")}</dt>
              <dd className="text-[20px] font-semibold">
                <bdi dir="ltr" className="font-mono">
                  {formatPKR(order.total)}
                </bdi>
              </dd>
            </div>
          </dl>
          {order.city ? (
            <p className="mt-3 text-[14px] text-muted-foreground">
              {t("deliverTo", { city: order.city })}
            </p>
          ) : null}
        </section>
      </div>

      {order.gift ? <GiftPanel gift={order.gift} hidePrices={hidePrices} /> : null}
    </div>
  );
}

function GiftWrapRow({ amount }: { amount: number }) {
  const t = useTranslations("StoreGift");
  return (
    <div className="flex justify-between gap-4">
      <dt>{t("wrapLine")}</dt>
      <dd>
        {amount > 0 ? (
          <bdi dir="ltr" className="font-mono">
            {formatPKR(amount)}
          </bdi>
        ) : (
          t("wrapFree")
        )}
      </dd>
    </div>
  );
}

function GiftPanel({ gift, hidePrices }: { gift: GiftDetails; hidePrices: boolean }) {
  const t = useTranslations("StoreGift");
  const locale = useLocale();
  const [downloadError, setDownloadError] = useState(false);
  const lang = giftCardLanguage(gift, locale);
  const svg = useMemo(
    () =>
      buildGiftCardSvg({
        title: t(`card.titles.${lang}.${gift.occasion}`),
        recipientLine: gift.recipient ? t(`card.for.${lang}`, { name: gift.recipient }) : "",
        message: gift.message,
        footer: t(`card.footer.${lang}`),
        background: giftCardBackground(gift.occasion),
      }),
    [t, lang, gift],
  );
  const preview = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;

  function download() {
    setDownloadError(false);
    try {
      const a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml;charset=utf-8" }));
      a.download = giftCardFileName(gift.occasion);
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    } catch {
      setDownloadError(true);
    }
  }

  return (
    <section
      aria-labelledby="order-gift-title"
      className="ap-co-panel flex flex-col gap-4 lg:sticky lg:top-28"
    >
      <h2 id="order-gift-title" className="ap-co-h2 flex-wrap">
        <GiftBadge />
        <span>{t(`occasions.${gift.occasion}`)}</span>
      </h2>

      <dl className="flex flex-col gap-3 text-[15px]">
        <div>
          <dt className="text-[13px] text-muted-foreground">{t("orderPage.recipientLabel")}</dt>
          <dd className="font-semibold" dir={textDirection(gift.recipient)}>
            {gift.recipient || (
              <span className="font-normal text-muted-foreground">
                {t("orderPage.noRecipient")}
              </span>
            )}
          </dd>
        </div>
        <div>
          <dt className="text-[13px] text-muted-foreground">{t("orderPage.messageLabel")}</dt>
          <dd
            className="break-words whitespace-pre-line"
            dir={textDirection(gift.message)}
            lang={textDirection(gift.message) === "rtl" ? "ur" : undefined}
          >
            {gift.message || (
              <span className="text-muted-foreground">{t("orderPage.noMessage")}</span>
            )}
          </dd>
        </div>
      </dl>

      <p className="flex items-center gap-2 text-[14px]">
        {hidePrices ? (
          <EyeOff aria-hidden className="size-4 shrink-0" />
        ) : (
          <Eye aria-hidden className="size-4 shrink-0" />
        )}
        {hidePrices ? t("orderPage.pricesHidden") : t("orderPage.pricesShown")}
      </p>

      <figure className="flex flex-col items-center gap-2">
        <Image
          src={preview}
          alt={t("orderPage.cardPreview")}
          width={210}
          height={296}
          unoptimized
          className="h-auto w-full max-w-[240px] rounded-[14px] border border-border bg-paper"
        />
        <figcaption className="text-[13px] text-muted-foreground">
          {t("orderPage.printNote")}
        </figcaption>
      </figure>

      <button type="button" onClick={download} className="ap-co-pay">
        <Download aria-hidden className="size-4" />
        {t("orderPage.download")}
      </button>
      {downloadError ? (
        <p role="alert" className="text-[14px] text-destructive-text">
          {t("orderPage.downloadError")}
        </p>
      ) : null}
    </section>
  );
}
