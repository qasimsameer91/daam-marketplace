"use client";

import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import type { SellCatalog } from "@/lib/catalog/seed-catalog";
import { formatPKR, parsePKR } from "@/lib/domain/pricing";
import { MAX_DESCRIPTION } from "@/lib/validation/listing";
import { PartFieldError, partErrorId, usePartForm, useSetPartField } from "./part-form-context";

/** Step 4: price (integer PKR), negotiable, city and an optional plain-text description. */
export function PartStepPrice({ cities }: { cities: SellCatalog["cities"] }) {
  const t = useTranslations("PartSell.price");
  const locale = useLocale();
  const { watch, getValues, formState } = usePartForm();
  const setField = useSetPartField();
  const price = watch("pricePkr");
  const description = watch("description") ?? "";
  const [priceText, setPriceText] = useState(() => {
    const v = getValues("pricePkr");
    return typeof v === "number" && Number.isFinite(v) ? String(v) : "";
  });
  const validPrice = typeof price === "number" && Number.isFinite(price) && price > 0;
  const err = formState.errors;

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-3">
        <label htmlFor="field-pricePkr" className="text-sm font-semibold">
          {t("label")}
        </label>
        <Input
          id="field-pricePkr"
          inputMode="decimal"
          autoComplete="off"
          value={priceText}
          placeholder={t("placeholder")}
          onChange={(e) => {
            setPriceText(e.target.value);
            setField("pricePkr", parsePKR(e.target.value) ?? Number.NaN);
          }}
          className="max-w-xs font-mono text-lg"
          aria-invalid={!!err.pricePkr || undefined}
          aria-describedby={["part-price-preview", err.pricePkr ? partErrorId("pricePkr") : null]
            .filter(Boolean)
            .join(" ")}
        />
        <p
          id="part-price-preview"
          className="font-mono text-sm text-muted-foreground"
          aria-live="polite"
        >
          {validPrice ? <bdi dir="ltr">{formatPKR(price)}</bdi> : null}
        </p>
        <PartFieldError name="pricePkr" />
        <label className="flex min-h-11 w-fit cursor-pointer items-center gap-3 text-sm">
          <Switch
            checked={!!watch("isNegotiable")}
            onCheckedChange={(v) => setField("isNegotiable", v)}
          />
          {t("negotiable")}
        </label>
      </div>

      <div className="flex max-w-sm flex-col gap-1.5">
        <span id="part-city-label" className="text-sm font-semibold">
          {t("city")}
        </span>
        <Select
          value={watch("citySlug") || undefined}
          onValueChange={(v) => setField("citySlug", v)}
        >
          <SelectTrigger
            id="field-citySlug"
            aria-labelledby="part-city-label"
            aria-invalid={!!err.citySlug || undefined}
            aria-describedby={err.citySlug ? partErrorId("citySlug") : undefined}
            className="w-full"
          >
            <SelectValue placeholder={t("cityPlaceholder")} />
          </SelectTrigger>
          <SelectContent>
            {cities.map((c) => (
              <SelectItem key={c.slug} value={c.slug}>
                {locale === "ur" ? c.nameUr : c.nameEn}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <PartFieldError name="citySlug" />
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="field-description" className="text-sm font-semibold">
          {t("description")}
        </label>
        <p id="part-description-help" className="text-xs text-muted-foreground">
          {t("descriptionHint")}
        </p>
        <Textarea
          id="field-description"
          rows={5}
          maxLength={MAX_DESCRIPTION}
          value={description}
          onChange={(e) => setField("description", e.target.value)}
          aria-invalid={!!err.description || undefined}
          aria-describedby={[
            "part-description-help",
            "part-description-count",
            err.description ? partErrorId("description") : null,
          ]
            .filter(Boolean)
            .join(" ")}
        />
        <p id="part-description-count" className="text-end font-mono text-xs text-muted-foreground">
          {description.length}/{MAX_DESCRIPTION}
        </p>
        <PartFieldError name="description" />
      </div>
    </div>
  );
}
