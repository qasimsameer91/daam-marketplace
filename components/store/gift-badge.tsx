import { Gift } from "lucide-react";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";

/** "Gift" status chip: icon + label (never colour alone), ink on lime. */
export function GiftBadge({ className }: { className?: string }) {
  const t = useTranslations("StoreGift");
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full bg-lime px-3 py-1 text-[13px] font-semibold text-ink",
        className,
      )}
    >
      <Gift aria-hidden className="size-4" />
      {t("badge")}
    </span>
  );
}
