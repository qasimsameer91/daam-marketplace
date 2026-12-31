"use client";

import { useTranslations } from "next-intl";
import { useState, type ReactNode } from "react";
import { useSearchParams } from "next/navigation";
import { StoreBuyBox } from "@/components/store/store-buy-box";
import { StoreOptionPicker } from "@/components/store/store-option-picker";
import { formatPKR } from "@/lib/domain/pricing";
import { Link } from "@/lib/i18n/navigation";
import {
  LEATHER_BRAND_NAMES,
  colourHex,
  colourKey,
  leatherCartId,
  type LeatherModelGroup,
} from "@/lib/store/leather-cases";

/** One phone model as the buy box needs it (no supplier data). */
export interface LeatherPurchaseFit {
  key: string;
  model: string;
  colours: string[];
  price: number;
  available: boolean;
  /** Pakfon Store page of this phone, when the store sells it. */
  phoneHref: string | null;
}

const bold = (chunks: ReactNode) => <bdi className="font-semibold text-ink">{chunks}</bdi>;

/**
 * Price, "Your phone" + colour pickers and the buy buttons for one leather case. The price
 * depends on the phone model; nothing can be bought until a phone (and colour) is picked.
 */
export function LeatherPurchase({
  slug,
  name,
  href,
  image,
  fits,
  modelGroups,
  priceFrom,
}: {
  slug: string;
  name: string;
  href: string;
  image: string | null;
  fits: LeatherPurchaseFit[];
  modelGroups: LeatherModelGroup[];
  /** Lowest price over the models, shown before a phone is picked. */
  priceFrom: number;
}) {
  const t = useTranslations("LeatherCases");
  // A link from the grid with a phone picked (`?model=`) opens with that phone chosen.
  const initialModel = useSearchParams().get("model");
  const [modelKey, setModelKey] = useState<string | null>(
    initialModel && fits.some((f) => f.key === initialModel) ? initialModel : null,
  );
  const fit = fits.find((f) => f.key === modelKey) ?? null;
  const [colourPick, setColourPick] = useState<string | null>(null);
  const colour =
    fit && colourPick && fit.colours.includes(colourPick)
      ? colourPick
      : fit?.colours.length === 1
        ? fit.colours[0]!
        : null;
  const ready = fit !== null && fit.available && (fit.colours.length === 0 || colour !== null);

  const pickModel = (key: string) => {
    setModelKey(key || null);
    // Keep the phone in the address so the page can be shared or reloaded.
    const q = new URLSearchParams(window.location.search);
    if (key) q.set("model", key);
    else q.delete("model");
    const qs = q.toString();
    window.history.replaceState(null, "", `${window.location.pathname}${qs ? `?${qs}` : ""}`);
  };

  const colourLabel = (c: string) => {
    const k = `opt.colour.${colourKey(c)}` as Parameters<typeof t.has>[0];
    return t.has(k) ? t(k) : c;
  };

  return (
    <>
      <div className="flex flex-col gap-1">
        <span
          data-signature-price
          aria-live="polite"
          className="store-price-swing daam-shine-host inline-block self-start bg-lime px-3 py-[5px] font-mono text-[28px] font-bold text-ink"
        >
          {fit ? (
            formatPKR(fit.price)
          ) : (
            <bdi>{t("fromPrice", { price: formatPKR(priceFrom) })}</bdi>
          )}
        </span>
      </div>

      <label className="flex flex-col gap-2 text-[14px] font-semibold text-ink">
        {t("product.pickModel")}
        <select
          value={modelKey ?? ""}
          onChange={(e) => pickModel(e.target.value)}
          className="min-h-12 w-full rounded-[10px] border border-border bg-white px-3 text-[15px] font-semibold text-ink"
        >
          <option value="">{t("product.pickModelPlaceholder")}</option>
          {modelGroups.map((g) => (
            <optgroup key={g.brand} label={LEATHER_BRAND_NAMES[g.brand]}>
              {g.models.map((m) => (
                <option key={m.key} value={m.key}>
                  {m.model}
                </option>
              ))}
            </optgroup>
          ))}
        </select>
      </label>

      {fit && fit.colours.length > 0 ? (
        <StoreOptionPicker
          kind="color"
          label={t("product.pickColour")}
          picked={colour ? bold(colourLabel(colour)) : null}
          options={fit.colours.map((c) => ({
            key: c,
            label: colourLabel(c),
            hex: colourHex(c),
            selected: c === colour,
          }))}
          onSelect={setColourPick}
        />
      ) : null}

      {!fit ? (
        <p role="status" className="text-[13px] text-muted-foreground">
          {t("product.pickFirst")}
        </p>
      ) : !ready && fit.available ? (
        <p role="status" className="text-[13px] text-muted-foreground">
          {t("product.pickColourFirst")}
        </p>
      ) : null}

      {fit && ready ? (
        <StoreBuyBox
          item={{
            id: leatherCartId(slug, fit.key, colour),
            name,
            price: fit.price,
            image,
            href: `${href}?model=${fit.key}`,
            variant: fit.model,
            ...(colour ? { color: colour, colorHex: colourHex(colour) } : {}),
          }}
          available={fit.available}
          comingSoon={false}
        />
      ) : (
        <StoreBuyBox
          item={{ id: `leather-${slug}`, name, price: priceFrom, image, href }}
          available={fit ? fit.available : true}
          comingSoon={false}
          variantPriceSoon
        />
      )}

      {fit?.phoneHref ? (
        <Link
          href={fit.phoneHref}
          prefetch={false}
          className="inline-flex min-h-11 items-center text-[14px] font-semibold underline underline-offset-4"
        >
          {t("product.seePhone", { model: fit.model })}
        </Link>
      ) : null}
    </>
  );
}
