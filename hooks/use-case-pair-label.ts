"use client";

import { useTranslations } from "next-intl";
import type { CartCasePair } from "@/lib/store/case-couple";
import { materialById } from "@/lib/store/case-materials";

/** Cart / checkout wording for a couple set: "Couple set: A + B" and its two materials. */
export function useCasePairLabel() {
  const t = useTranslations("CaseCouple");
  const ts = useTranslations("CaseStudio");
  return (pair: CartCasePair) => ({
    name: t("pairName", { left: pair.left.modelName, right: pair.right.modelName }),
    detail: t("cartDetail", {
      left: ts(materialById(pair.left.material).labelKey),
      right: ts(materialById(pair.right.material).labelKey),
    }),
  });
}
