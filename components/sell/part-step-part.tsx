"use client";

import { useTranslations } from "next-intl";
import { PartIcon } from "@/components/store/part-icon";
import { Input } from "@/components/ui/input";
import {
  MARKET_PART_CATEGORIES,
  cleanPartDetails,
  type MarketPartCategory,
} from "@/lib/domain/part-listing";
import { MAX_PART_BRAND, MAX_PART_MODEL } from "@/lib/validation/part-listing";
import { ChoiceCards } from "./choice-cards";
import { PartFieldError, partErrorId, usePartForm, useSetPartField } from "./part-form-context";

/** Step 1: which kind of part, brand and model (free text: there is no parts catalogue yet). */
export function PartStepPart() {
  const t = useTranslations("PartSell");
  const { watch, getValues, formState } = usePartForm();
  const setField = useSetPartField();
  const category = watch("category");

  const pickCategory = (next: MarketPartCategory) => {
    setField("category", next);
    // Answers that belonged to the old kind of part are dropped (GPU → CPU forgets mining).
    const v = getValues();
    if (!v.condition) return;
    const cleaned = cleanPartDetails({
      category: next,
      condition: v.condition,
      usedForMining: v.usedForMining ?? null,
      warrantyMonths: v.warrantyMonths ?? null,
      capacityGb: v.capacityGb ?? null,
      screenSizeIn: v.screenSizeIn ?? null,
      hasDeadPixels: v.hasDeadPixels ?? null,
    });
    for (const k of [
      "usedForMining",
      "warrantyMonths",
      "capacityGb",
      "screenSizeIn",
      "hasDeadPixels",
    ] as const)
      setField(k, cleaned[k]);
  };

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-2">
        <ChoiceCards
          name="category"
          legend={t("category.legend")}
          columns={2}
          value={category}
          onChange={pickCategory}
          invalid={!!formState.errors.category}
          describedBy={formState.errors.category ? partErrorId("category") : undefined}
          options={MARKET_PART_CATEGORIES.map((c) => ({
            value: c,
            title: t(`category.${c}`),
            icon: <PartIcon category={c} className="size-5" />,
          }))}
        />
        <PartFieldError name="category" />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="field-brand" className="text-sm font-semibold">
            {t("brand.label")}
          </label>
          <Input
            id="field-brand"
            autoComplete="off"
            maxLength={MAX_PART_BRAND}
            placeholder={t("brand.placeholder")}
            aria-invalid={!!formState.errors.brand || undefined}
            aria-describedby={formState.errors.brand ? partErrorId("brand") : undefined}
            value={watch("brand") ?? ""}
            onChange={(e) => setField("brand", e.target.value)}
          />
          <PartFieldError name="brand" />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="field-model" className="text-sm font-semibold">
            {t("model.label")}
          </label>
          <Input
            id="field-model"
            autoComplete="off"
            maxLength={MAX_PART_MODEL}
            placeholder={t("model.placeholder")}
            aria-invalid={!!formState.errors.model || undefined}
            aria-describedby={["model-hint", formState.errors.model ? partErrorId("model") : null]
              .filter(Boolean)
              .join(" ")}
            value={watch("model") ?? ""}
            onChange={(e) => setField("model", e.target.value)}
          />
          <p id="model-hint" className="text-xs text-muted-foreground">
            {t("model.hint")}
          </p>
          <PartFieldError name="model" />
        </div>
      </div>
    </div>
  );
}
