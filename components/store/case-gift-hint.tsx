import { Gift } from "lucide-react";
import { useTranslations } from "next-intl";

/** Custom case studio: a short note that gift mode (free card, prices hidden) is at checkout. */
export function CaseGiftHint() {
  const t = useTranslations("StoreGift");
  return (
    <p className="mt-3 flex items-start gap-2 rounded-[14px] bg-sand px-3 py-2.5 text-[13px] text-ink">
      <Gift aria-hidden className="mt-0.5 size-4 shrink-0 text-plum" />
      {t("studioHint")}
    </p>
  );
}
