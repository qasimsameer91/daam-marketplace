"use client";

import { RotateCcw } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { kindFromSellParams, type ListingKind } from "@/lib/listings/listing-kind";
import { PartSellWizard } from "./part-sell-wizard";
import type { SellData } from "./sell-form-context";
import { SellKindPicker } from "./sell-kind-picker";
import { SellWizard } from "./sell-wizard";

/**
 * /sell when NEXT_PUBLIC_PART_LISTINGS=on: "What are you selling?" first, then the phone wizard
 * (unchanged) or the PC part form. `?kind=pc_part` / `?kind=phone` and Phone Doctor's
 * `?model=…` links skip the question. With the flag off the page renders SellWizard directly.
 */
export function SellEntry(data: SellData) {
  const t = useTranslations("PartSell.kind");
  const params = useSearchParams();
  const [kind, setKind] = useState<ListingKind | null>(() => kindFromSellParams(params));
  const [picked, setPicked] = useState<ListingKind | null>(kind);

  if (!kind) {
    return (
      <SellKindPicker
        initial={picked}
        onPick={(k) => {
          setPicked(k);
          setKind(k);
          window.scrollTo({ top: 0 });
        }}
      />
    );
  }
  if (kind === "pc_part") {
    return <PartSellWizard cities={data.catalog.cities} onChangeKind={() => setKind(null)} />;
  }
  return (
    <div className="flex flex-col gap-2">
      <Button
        type="button"
        variant="ghost"
        size="sm"
        className="min-h-11 self-center"
        onClick={() => setKind(null)}
      >
        <RotateCcw aria-hidden />
        {t("change")}
      </Button>
      <SellWizard {...data} />
    </div>
  );
}
