"use client";

import { Check, EyeOff, Gift, Sparkles } from "lucide-react";
import { useTranslations } from "next-intl";
import { useId } from "react";
import { formatPKR } from "@/lib/domain/pricing";
import {
  GIFT_MESSAGE_MAX,
  GIFT_OCCASIONS,
  GIFT_RECIPIENT_MAX,
  GIFT_WRAP_PRICE_PKR,
  textDirection,
  type GiftErrors,
  type GiftState,
} from "@/lib/store/gift";
import { cn } from "@/lib/utils";

/**
 * Checkout step "Gift": a switch, then occasion, recipient name, card message (live counter,
 * plain text) and "Hide prices in the parcel" (on by default). Free unless the owner sets a
 * gift packing price. `highlight` = the cart has a case, so the option is called out.
 */
export function CheckoutGift({
  gift,
  errors,
  highlight,
  onChange,
}: {
  gift: GiftState;
  errors: GiftErrors;
  highlight: boolean;
  onChange: (patch: Partial<GiftState>) => void;
}) {
  const t = useTranslations("StoreGift");
  const ids = {
    hint: useId(),
    recipientHint: useId(),
    recipientErr: useId(),
    messageHint: useId(),
    messageCount: useId(),
    messageErr: useId(),
    hideHint: useId(),
  };
  const price = GIFT_WRAP_PRICE_PKR > 0 ? formatPKR(GIFT_WRAP_PRICE_PKR) : t("wrapFree");

  return (
    <section
      aria-labelledby="co-gift-title"
      className={cn("ap-co-panel", highlight && "ring-2 ring-lime")}
    >
      <h2 id="co-gift-title" className="ap-co-h2">
        <span className="ap-co-step">3</span>
        {t("sectionTitle")}
      </h2>

      {highlight ? (
        <p className="mb-4 inline-flex items-center gap-1.5 rounded-full bg-lime px-3 py-1 text-[13px] font-semibold text-ink">
          <Sparkles aria-hidden className="size-3.5" />
          {t("caseHighlight")}
        </p>
      ) : null}

      <button
        type="button"
        role="switch"
        id="co-gift-switch"
        aria-checked={gift.enabled}
        aria-describedby={ids.hint}
        onClick={() => onChange({ enabled: !gift.enabled })}
        className="flex min-h-11 w-full items-center gap-3 rounded-[14px] bg-paper px-4 py-3 text-start focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
      >
        <Gift aria-hidden className="size-5 shrink-0 text-plum" />
        <span className="min-w-0 flex-1">
          <span className="block text-[15px] font-semibold">{t("toggle")}</span>
          <span id={ids.hint} className="block text-[13px] text-muted-foreground">
            {t("toggleHint")}
          </span>
        </span>
        <span
          aria-hidden
          className={cn(
            "relative inline-flex h-7 w-12 shrink-0 items-center rounded-full p-0.5",
            gift.enabled ? "bg-plum" : "bg-mist",
          )}
        >
          <span
            className={cn(
              "size-6 rounded-full bg-paper shadow-sm motion-safe:transition-transform motion-safe:duration-200 motion-safe:ease-[cubic-bezier(0.2,0,0,1)]",
              gift.enabled ? "translate-x-5 rtl:-translate-x-5" : "translate-x-0",
            )}
          />
        </span>
      </button>

      {gift.enabled ? (
        <div className="mt-5 flex flex-col gap-5">
          <fieldset>
            <legend className="mb-2 text-[14px] font-semibold">{t("occasion")}</legend>
            <div className="flex flex-wrap gap-2">
              {GIFT_OCCASIONS.map((o) => {
                const on = gift.occasion === o;
                return (
                  <label
                    key={o}
                    className={cn(
                      "inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-full border px-4 text-[14px] font-semibold has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring",
                      on ? "border-plum bg-plum text-paper" : "border-border bg-paper text-ink",
                    )}
                  >
                    <input
                      type="radio"
                      name="gift-occasion"
                      value={o}
                      checked={on}
                      onChange={() => onChange({ occasion: o })}
                      className="sr-only"
                    />
                    {on ? <Check aria-hidden className="size-4" /> : null}
                    {t(`occasions.${o}`)}
                  </label>
                );
              })}
            </div>
          </fieldset>

          <div>
            <label htmlFor="co-gift-recipient" className="mb-1.5 block text-[14px] font-semibold">
              {t("recipient")}
              <span className="font-normal text-muted-foreground"> · {t("optional")}</span>
            </label>
            <input
              id="co-gift-recipient"
              name="giftRecipient"
              className="ap-co-input"
              value={gift.recipient}
              maxLength={GIFT_RECIPIENT_MAX}
              autoComplete="off"
              dir={textDirection(gift.recipient)}
              aria-invalid={errors.recipient ? true : undefined}
              aria-describedby={
                [ids.recipientHint, errors.recipient ? ids.recipientErr : null]
                  .filter(Boolean)
                  .join(" ") || undefined
              }
              onChange={(e) => onChange({ recipient: e.target.value })}
            />
            <p id={ids.recipientHint} className="mt-1 text-[13px] text-muted-foreground">
              {t("recipientHint")}
            </p>
            {errors.recipient ? (
              <p id={ids.recipientErr} className="mt-1 text-[13px] text-destructive-text">
                {t(`err.recipient.${errors.recipient}` as "err.recipient.tooLong")}
              </p>
            ) : null}
          </div>

          <div>
            <div className="mb-1.5 flex items-baseline justify-between gap-3">
              <label htmlFor="co-gift-message" className="text-[14px] font-semibold">
                {t("message")}
                <span className="font-normal text-muted-foreground"> · {t("optional")}</span>
              </label>
              <span
                id={ids.messageCount}
                aria-label={t("counterLabel", {
                  count: gift.message.length,
                  max: GIFT_MESSAGE_MAX,
                })}
                className={cn(
                  "font-mono text-[13px] tabular-nums",
                  gift.message.length >= GIFT_MESSAGE_MAX
                    ? "font-semibold text-destructive-text"
                    : "text-muted-foreground",
                )}
              >
                <bdi dir="ltr">
                  {t("counter", { count: gift.message.length, max: GIFT_MESSAGE_MAX })}
                </bdi>
              </span>
            </div>
            <textarea
              id="co-gift-message"
              name="giftMessage"
              rows={4}
              className="ap-co-input"
              value={gift.message}
              maxLength={GIFT_MESSAGE_MAX}
              dir={textDirection(gift.message)}
              aria-invalid={errors.message ? true : undefined}
              aria-describedby={[
                ids.messageHint,
                ids.messageCount,
                errors.message ? ids.messageErr : null,
              ]
                .filter(Boolean)
                .join(" ")}
              onChange={(e) => onChange({ message: e.target.value })}
            />
            <p id={ids.messageHint} className="mt-1 text-[13px] text-muted-foreground">
              {t("messageHint")}
            </p>
            {errors.message ? (
              <p id={ids.messageErr} className="mt-1 text-[13px] text-destructive-text">
                {t(`err.message.${errors.message}` as "err.message.tooLong")}
              </p>
            ) : null}
          </div>

          <label className="flex min-h-11 cursor-pointer items-start gap-3 rounded-[14px] bg-paper px-4 py-3">
            <input
              type="checkbox"
              checked={gift.hidePrices}
              aria-describedby={ids.hideHint}
              onChange={(e) => onChange({ hidePrices: e.target.checked })}
              className="mt-0.5 size-5 shrink-0 accent-plum"
            />
            <span className="min-w-0">
              <span className="flex items-center gap-1.5 text-[15px] font-semibold">
                <EyeOff aria-hidden className="size-4" />
                {t("hidePrices")}
              </span>
              <span id={ids.hideHint} className="block text-[13px] text-muted-foreground">
                {t("hidePricesHint")}
              </span>
            </span>
          </label>

          <p className="flex items-center justify-between gap-3 text-[14px]">
            <span>{t("wrapLine")}</span>
            <span className="font-mono font-semibold">{price}</span>
          </p>
        </div>
      ) : null}
    </section>
  );
}
