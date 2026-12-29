"use client";

import { useTranslations } from "next-intl";
import { useState, type ReactNode } from "react";
import { StoreBuyBox } from "@/components/store/store-buy-box";
import { StoreCompareToggle } from "@/components/store/store-compare-toggle";
import { StoreOptionPicker } from "@/components/store/store-option-picker";
import { formatPKR } from "@/lib/domain/pricing";
import type { CartItem } from "@/lib/store/cart";
import { cartLineId, type StoreColor, type VariantOption } from "@/lib/store/variants";

/** RAM/storage figures stay left-to-right inside Urdu text. */
const ltr = (chunks: ReactNode) => (
  <bdi dir="ltr" className="font-semibold text-ink">
    {chunks}
  </bdi>
);
const bold = (chunks: ReactNode) => <bdi className="font-semibold text-ink">{chunks}</bdi>;

/**
 * Price, colour + memory pickers and the buy buttons for one Daam Store phone. The store has one
 * price per phone, for one variant (`priced`); picking another variant says its price is coming
 * soon and turns the buy buttons off. A variant that is its own store listing opens that page.
 */
export function StorePurchase({
  item,
  available,
  comingSoon,
  priceUnknown,
  colors,
  variants,
  soundToggle,
}: {
  item: Omit<CartItem, "qty" | "color" | "colorHex" | "variant">;
  available: boolean;
  comingSoon: boolean;
  priceUnknown: boolean;
  colors: StoreColor[];
  variants: VariantOption[];
  soundToggle?: ReactNode;
}) {
  const t = useTranslations("DaamStore");
  const pricedVariant = variants.find((v) => v.priced) ?? null;
  const [colorName, setColorName] = useState<string | null>(colors[0]?.name ?? null);
  const [variantKey, setVariantKey] = useState<string | null>(
    pricedVariant?.key ?? variants[0]?.key ?? null,
  );
  const color = colors.find((c) => c.name === colorName) ?? null;
  const variant = variants.find((v) => v.key === variantKey) ?? null;
  // No variants, or the priced one is picked: the listed price applies.
  const hasPrice = variant === null || variant.priced;

  const priceLabel = priceUnknown
    ? t("priceSoon")
    : hasPrice
      ? formatPKR(item.price)
      : t("variantPriceSoon");

  return (
    <>
      <div className="flex flex-col gap-1">
        <div className="flex items-center justify-between gap-3">
          <span
            data-signature-price
            aria-live="polite"
            className={
              hasPrice
                ? "store-price-swing daam-shine-host inline-block bg-lime px-3 py-[5px] font-mono text-[28px] font-bold text-ink"
                : "ap-price-soon inline-block font-bold text-ink"
            }
          >
            {priceLabel}
          </span>
          {soundToggle}
        </div>
        {variants.length > 1 && pricedVariant && hasPrice && !priceUnknown ? (
          <p className="text-[13px] text-muted-foreground">
            {t.rich("pricedFor", { variant: pricedVariant.label, v: ltr })}
          </p>
        ) : null}
      </div>

      {colors.length > 0 ? (
        <StoreOptionPicker
          kind="color"
          label={t("colorLabel")}
          picked={color ? bold(color.name) : null}
          options={colors.map((c) => ({
            key: c.name,
            label: c.name,
            hex: c.hex,
            selected: c.name === colorName,
          }))}
          onSelect={setColorName}
        />
      ) : null}

      {variants.length > 0 ? (
        <StoreOptionPicker
          kind="variant"
          label={t("variantLabel")}
          picked={variant ? ltr(variant.label) : null}
          options={variants.map((v) => ({
            key: v.key,
            label: v.label,
            href: v.href && !v.priced ? v.href : null,
            note: !v.priced && !v.href && available ? t("priceSoon") : null,
            selected: v.key === variantKey,
          }))}
          ownPageLabel={(label) => t("variantOwnPage", { variant: label })}
          onSelect={setVariantKey}
        />
      ) : null}

      {!hasPrice && available && pricedVariant ? (
        <p role="status" className="text-[13px] text-muted-foreground">
          {t.rich("variantPriceSoonHint", { variant: pricedVariant.label, v: ltr })}
        </p>
      ) : null}

      <StoreBuyBox
        item={{
          ...item,
          id: cartLineId(item.id, variant?.key, color?.name),
          ...(color ? { color: color.name, colorHex: color.hex } : {}),
          ...(variant ? { variant: variant.label } : {}),
        }}
        available={available}
        comingSoon={comingSoon}
        variantPriceSoon={!hasPrice}
      />
      <StoreCompareToggle href={item.href} name={item.name} />
    </>
  );
}
