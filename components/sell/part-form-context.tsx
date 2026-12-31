"use client";

import { CircleAlert } from "lucide-react";
import { useTranslations } from "next-intl";
import { useFormContext } from "react-hook-form";
import type { PartListingField, PartListingInput } from "@/lib/validation/part-listing";

export function usePartForm() {
  return useFormContext<PartListingInput>();
}

/** Set a value from a custom control and clear its error. */
export function useSetPartField() {
  const { setValue, clearErrors } = usePartForm();
  return <K extends PartListingField>(name: K, value: PartListingInput[K]) => {
    setValue(name, value as never, { shouldDirty: true });
    clearErrors(name);
  };
}

/** Same id scheme as the phone wizard (`error-<field>`), so the shared photo step lines up. */
export const partErrorId = (name: PartListingField) => `error-${name}`;

/** "" → null, anything else → a number (NaN when it isn't one, so the schema can say so). */
export function parseNumberField(text: string): number | null {
  const trimmed = text.trim().replace(",", ".");
  return trimmed === "" ? null : Number(trimmed);
}

/** Translates a part schema error code for one field. Icon + text, not colour alone. */
export function PartFieldError({ name }: { name: PartListingField }) {
  const t = useTranslations("PartSell.errors");
  const { formState } = usePartForm();
  const code = formState.errors[name]?.message;
  if (!code) return null;
  return (
    <p id={partErrorId(name)} className="flex items-start gap-1.5 text-sm text-destructive-text">
      <CircleAlert aria-hidden className="mt-0.5 size-4 shrink-0" />
      {t.has(code as "fallback") ? t(code as "fallback") : t("fallback")}
    </p>
  );
}
