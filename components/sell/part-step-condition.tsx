"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import {
  CAPACITY_CHOICES,
  MAX_PART_WARRANTY_MONTHS,
  MONITOR_SIZE_LIMITS,
  PART_CONDITIONS,
  formatCapacity,
  needsCapacity,
  needsMiningAndWarranty,
  needsMonitorDetails,
} from "@/lib/domain/part-listing";
import { ChipGroup } from "./chip-group";
import { ChoiceCards } from "./choice-cards";
import {
  PartFieldError,
  parseNumberField,
  partErrorId,
  usePartForm,
  useSetPartField,
} from "./part-form-context";

type YesNo = "yes" | "no";
const toYesNo = (v: boolean | null | undefined): YesNo | null =>
  v === true ? "yes" : v === false ? "no" : null;

/** Step 2: condition, then only the questions this kind of part needs. */
export function PartStepCondition() {
  const t = useTranslations("PartSell");
  const { watch, getValues, formState } = usePartForm();
  const setField = useSetPartField();
  const category = watch("category");
  const capacity = watch("capacityGb");
  const err = formState.errors;
  const yesNo = [
    { value: "yes" as const, label: t("mining.yes") },
    { value: "no" as const, label: t("mining.no") },
  ];
  // Text of the number boxes, so "23." can be typed on the way to "23.8".
  const [text, setText] = useState(() => {
    const v = getValues();
    const s = (n: number | null | undefined) =>
      typeof n === "number" && !Number.isNaN(n) ? String(n) : "";
    return { warranty: s(v.warrantyMonths), capacity: s(v.capacityGb), screen: s(v.screenSizeIn) };
  });
  const capacityChoices: readonly number[] =
    category && needsCapacity(category) ? CAPACITY_CHOICES[category] : [];
  const capacityChip =
    typeof capacity === "number" && capacityChoices.includes(capacity) ? String(capacity) : null;

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-2">
        <ChoiceCards
          name="condition"
          legend={t("condition.legend")}
          value={watch("condition")}
          onChange={(v) => setField("condition", v)}
          invalid={!!err.condition}
          describedBy={err.condition ? partErrorId("condition") : undefined}
          options={PART_CONDITIONS.map((c) => ({
            value: c,
            title: t(`condition.${c}`),
            description: t(`condition.${c}Body`),
          }))}
        />
        <PartFieldError name="condition" />
      </div>

      {category && needsMiningAndWarranty(category) ? (
        <>
          <div className="flex flex-col gap-2">
            <ChipGroup
              name="usedForMining"
              legend={t("mining.legend")}
              options={yesNo}
              value={toYesNo(watch("usedForMining"))}
              onChange={(v) => setField("usedForMining", v === "yes")}
              invalid={!!err.usedForMining}
              describedBy={["mining-hint", err.usedForMining ? partErrorId("usedForMining") : null]
                .filter(Boolean)
                .join(" ")}
            />
            <p id="mining-hint" className="text-xs text-muted-foreground">
              {t("mining.hint")}
            </p>
            <PartFieldError name="usedForMining" />
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="field-warrantyMonths" className="text-sm font-semibold">
              {t("warranty.label")}
            </label>
            <Input
              id="field-warrantyMonths"
              inputMode="numeric"
              autoComplete="off"
              className="max-w-40 font-mono"
              value={text.warranty}
              max={MAX_PART_WARRANTY_MONTHS}
              onChange={(e) => {
                setText((x) => ({ ...x, warranty: e.target.value }));
                setField("warrantyMonths", parseNumberField(e.target.value));
              }}
              aria-invalid={!!err.warrantyMonths || undefined}
              aria-describedby={[
                "warranty-hint",
                err.warrantyMonths ? partErrorId("warrantyMonths") : null,
              ]
                .filter(Boolean)
                .join(" ")}
            />
            <p id="warranty-hint" className="text-xs text-muted-foreground">
              {t("warranty.hint")}
            </p>
            <PartFieldError name="warrantyMonths" />
          </div>
        </>
      ) : null}

      {category && needsCapacity(category) ? (
        <div className="flex flex-col gap-2">
          <ChipGroup
            name="capacityGb"
            legend={t("capacity.legend")}
            options={capacityChoices.map((gb) => ({
              value: String(gb),
              label: <bdi dir="ltr">{formatCapacity(gb)}</bdi>,
            }))}
            value={capacityChip}
            onChange={(v) => {
              setText((x) => ({ ...x, capacity: "" }));
              setField("capacityGb", Number(v));
            }}
            invalid={!!err.capacityGb}
            describedBy={err.capacityGb ? partErrorId("capacityGb") : undefined}
          />
          <label htmlFor="capacity-other" className="text-sm">
            {t("capacity.other")}
          </label>
          <Input
            id="capacity-other"
            inputMode="numeric"
            autoComplete="off"
            className="max-w-40 font-mono"
            value={capacityChip ? "" : text.capacity}
            onChange={(e) => {
              setText((x) => ({ ...x, capacity: e.target.value }));
              setField("capacityGb", parseNumberField(e.target.value));
            }}
            aria-describedby="capacity-hint"
          />
          <p id="capacity-hint" className="text-xs text-muted-foreground">
            {t("capacity.hint")}
          </p>
          <PartFieldError name="capacityGb" />
        </div>
      ) : null}

      {category && needsMonitorDetails(category) ? (
        <>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="field-screenSizeIn" className="text-sm font-semibold">
              {t("screen.label")}
            </label>
            <Input
              id="field-screenSizeIn"
              inputMode="decimal"
              autoComplete="off"
              className="max-w-40 font-mono"
              placeholder={t("screen.placeholder")}
              min={MONITOR_SIZE_LIMITS.min}
              max={MONITOR_SIZE_LIMITS.max}
              value={text.screen}
              onChange={(e) => {
                setText((x) => ({ ...x, screen: e.target.value }));
                setField("screenSizeIn", parseNumberField(e.target.value));
              }}
              aria-invalid={!!err.screenSizeIn || undefined}
              aria-describedby={err.screenSizeIn ? partErrorId("screenSizeIn") : undefined}
            />
            <PartFieldError name="screenSizeIn" />
          </div>
          <div className="flex flex-col gap-2">
            <ChipGroup
              name="hasDeadPixels"
              legend={t("deadPixels.legend")}
              options={[
                { value: "yes" as const, label: t("deadPixels.yes") },
                { value: "no" as const, label: t("deadPixels.no") },
              ]}
              value={toYesNo(watch("hasDeadPixels"))}
              onChange={(v) => setField("hasDeadPixels", v === "yes")}
              invalid={!!err.hasDeadPixels}
              describedBy={err.hasDeadPixels ? partErrorId("hasDeadPixels") : undefined}
            />
            <PartFieldError name="hasDeadPixels" />
          </div>
        </>
      ) : null}
    </div>
  );
}
