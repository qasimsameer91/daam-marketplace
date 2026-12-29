"use client";

import { Check, GitCompareArrows } from "lucide-react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { useStoreCompare } from "@/hooks/use-store-compare";
import { useRouter } from "@/lib/i18n/navigation";
import {
  MAX_COMPARE,
  compareHref,
  readCompare,
  shortIdFromHref,
  toggleCompare,
} from "@/lib/store/compare";
import { cn } from "@/lib/utils";

/** Small ghost pill on a store product page: add this phone to (or take it out of) compare. */
export function StoreCompareToggle({ href, name }: { href: string; name: string }) {
  const t = useTranslations("StoreCompare");
  const router = useRouter();
  const ids = useStoreCompare();
  const id = shortIdFromHref(href);
  if (!id) return null;
  const picked = ids.includes(id);

  function onClick() {
    const result = toggleCompare(id!);
    if (result === "full") {
      toast.error(t("full", { max: MAX_COMPARE }));
    } else if (result === "added") {
      toast.success(t("added"), {
        action: {
          label: t("openCompare"),
          onClick: () => router.push(compareHref(readCompare())),
        },
      });
    } else if (result === "removed") {
      toast(t("removed"));
    }
  }

  return (
    <button
      type="button"
      aria-pressed={picked}
      aria-label={picked ? t("toggleRemoveLabel", { name }) : t("toggleAddLabel", { name })}
      onClick={onClick}
      className={cn(
        "store-press inline-flex min-h-11 items-center gap-2 self-start rounded-full border px-4 text-[14px] font-semibold transition-colors",
        picked
          ? "border-[#2b0f1c] bg-[#2b0f1c] text-white"
          : "border-[#2b0f1c]/25 bg-transparent text-[#2b0f1c] hover:bg-[#2b0f1c]/[0.06]",
      )}
    >
      {picked ? (
        <Check aria-hidden className="size-4" />
      ) : (
        <GitCompareArrows aria-hidden className="size-4" />
      )}
      {picked ? t("toggleAdded") : t("toggleAdd")}
    </button>
  );
}
