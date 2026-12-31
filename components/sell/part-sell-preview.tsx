"use client";

import { Pencil } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { PartListingCard } from "@/components/daam/part-listing-card";
import { Button } from "@/components/ui/button";
import type { SellCatalog } from "@/lib/catalog/seed-catalog";
import {
  formatCapacity,
  partSpecLabel,
  partTitle,
  type MarketPartCategory,
  type PartCondition,
} from "@/lib/domain/part-listing";
import { formatPKR } from "@/lib/domain/pricing";
import type { PartStep } from "@/lib/validation/part-listing";
import { usePartForm } from "./part-form-context";

/** Preview: the card buyers would see + every answer with an Edit link back to its step. */
export function PartSellPreview({
  cities,
  onEdit,
}: {
  cities: SellCatalog["cities"];
  onEdit: (step: PartStep) => void;
}) {
  const t = useTranslations("PartSell");
  const locale = useLocale();
  const { getValues } = usePartForm();
  const v = getValues();
  const category = v.category as MarketPartCategory;
  const condition = v.condition as PartCondition;
  const city = cities.find((c) => c.slug === v.citySlug);
  const cityName = city ? (locale === "ur" ? city.nameUr : city.nameEn) : "";
  const title = partTitle(v.brand ?? "", v.model ?? "");
  const details = [
    v.usedForMining !== null && v.usedForMining !== undefined
      ? v.usedForMining
        ? t("card.mined")
        : t("card.notMined")
      : null,
    typeof v.warrantyMonths === "number"
      ? v.warrantyMonths > 0
        ? t("card.warranty", { months: v.warrantyMonths })
        : t("card.noWarranty")
      : null,
    typeof v.capacityGb === "number" ? formatCapacity(v.capacityGb) : null,
    typeof v.screenSizeIn === "number" ? `${v.screenSizeIn}″` : null,
    v.hasDeadPixels !== null && v.hasDeadPixels !== undefined
      ? v.hasDeadPixels
        ? t("card.deadPixels")
        : t("card.noDeadPixels")
      : null,
  ].filter((x): x is string => !!x);

  const rows: { step: PartStep; label: string; value: React.ReactNode }[] = [
    { step: "part", label: t("preview.category"), value: t(`category.${category}`) },
    { step: "part", label: t("preview.brandModel"), value: <bdi>{title}</bdi> },
    { step: "condition", label: t("preview.condition"), value: t(`condition.${condition}`) },
    {
      step: "condition",
      label: t("preview.details"),
      value: details.length ? details.join(" · ") : t("preview.none"),
    },
    {
      step: "photos",
      label: t("preview.photos"),
      value: t("preview.photoCount", { count: v.photos?.length ?? 0 }),
    },
    {
      step: "price",
      label: t("preview.price"),
      value: (
        <bdi dir="ltr" className="font-mono">
          {formatPKR(v.pricePkr ?? 0)}
        </bdi>
      ),
    },
    { step: "price", label: t("preview.city"), value: cityName },
  ];

  return (
    <div className="flex flex-col gap-6">
      <p className="text-sm text-muted-foreground">{t("preview.lead")}</p>
      <div className="max-w-xs">
        <PartListingCard
          listing={{
            id: "preview",
            category,
            title,
            specLabel: partSpecLabel({
              category,
              capacityGb: v.capacityGb ?? null,
              screenSizeIn: v.screenSizeIn ?? null,
            }),
            condition,
            pricePkr: v.pricePkr ?? 0,
            city: cityName,
            usedForMining: v.usedForMining ?? null,
            warrantyMonths: v.warrantyMonths ?? null,
            hasDeadPixels: v.hasDeadPixels ?? null,
            imageUrl: v.photos?.[0]?.url ?? null,
          }}
        />
      </div>
      <dl className="divide-y divide-border rounded-card border border-border">
        {rows.map((row) => (
          <div key={row.label} className="flex items-center gap-3 p-3 text-sm">
            <dt className="w-32 shrink-0 text-muted-foreground">{row.label}</dt>
            <dd className="min-w-0 flex-1 break-words">{row.value}</dd>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="min-h-11"
              onClick={() => onEdit(row.step)}
              aria-label={`${t("preview.edit")}: ${row.label}`}
            >
              <Pencil aria-hidden />
              {t("preview.edit")}
            </Button>
          </div>
        ))}
        {v.description?.trim() ? (
          <div className="flex flex-col gap-1 p-3 text-sm">
            <dt className="text-muted-foreground">{t("preview.description")}</dt>
            {/* Plain text only: never rendered as HTML. */}
            <dd className="whitespace-pre-wrap">{v.description.trim()}</dd>
          </div>
        ) : null}
      </dl>
    </div>
  );
}
