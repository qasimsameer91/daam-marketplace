"use client";

import { Check, GitCompareArrows } from "lucide-react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { useSectionCompare } from "@/hooks/use-section-compare";
import { useRouter } from "@/lib/i18n/navigation";
import {
  MAX_COMPARE,
  isPcCompareGroup,
  readSectionCompare,
  restartSectionCompare,
  sectionCompareHref,
  slugFromHref,
  toggleSectionCompare,
  type CompareSection,
} from "@/lib/store/compare";
import { cn } from "@/lib/utils";

/**
 * "Compare" / "Added" pill on a laptop or PC part card. A full list, or a list of another part
 * type, is never replaced quietly: the buyer gets a message and can start a new list on purpose.
 */
export function StoreCompareCardToggle({
  section,
  href,
  group,
  name,
}: {
  section: CompareSection;
  href: string;
  /** PC part category of this card; null for laptops. */
  group: string | null;
  name: string;
}) {
  const t = useTranslations("SectionCompare");
  const router = useRouter();
  const list = useSectionCompare(section);
  const id = slugFromHref(href);
  if (!id) return null;
  const picked = list.ids.includes(id);
  const catName = (g: string | null) => (isPcCompareGroup(g) ? t(`cats.${g}`) : "");
  const openCompare = () =>
    router.push(sectionCompareHref(section, readSectionCompare(section).ids));

  function onClick() {
    const result = toggleSectionCompare(section, id!, group);
    if (result === "added") {
      toast.success(t("added"), { action: { label: t("openCompare"), onClick: openCompare } });
    } else if (result === "removed") {
      toast(t("removed"));
    } else if (result === "full") {
      toast.error(
        section === "laptops"
          ? t("fullLaptops", { max: MAX_COMPARE })
          : t("fullPc", { max: MAX_COMPARE }),
        {
          action: { label: t("openCompare"), onClick: openCompare },
        },
      );
    } else if (result === "other-group") {
      toast.error(t("otherGroup", { current: catName(readSectionCompare(section).group) }), {
        action: {
          label: t("newList"),
          onClick: () => {
            if (restartSectionCompare(section, id!, group) === "added") toast.success(t("added"));
          },
        },
      });
    }
  }

  return (
    <button
      type="button"
      aria-pressed={picked}
      aria-label={picked ? t("toggleRemoveLabel", { name }) : t("toggleAddLabel", { name })}
      onClick={onClick}
      className={cn(
        "store-press inline-flex min-h-11 w-full items-center justify-center gap-1.5 rounded-full border text-[12px] font-bold transition-colors",
        picked
          ? "border-[#2b0f1c] bg-[#2b0f1c] text-white"
          : "border-[#2b0f1c]/25 bg-transparent text-[#2b0f1c] hover:bg-[#2b0f1c]/[0.06]",
      )}
    >
      {picked ? (
        <Check aria-hidden className="size-[14px]" />
      ) : (
        <GitCompareArrows aria-hidden className="size-[14px]" />
      )}
      {picked ? t("toggleAdded") : t("toggleAdd")}
    </button>
  );
}
