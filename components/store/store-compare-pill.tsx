"use client";

import { GitCompareArrows, X } from "lucide-react";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { useSectionCompare } from "@/hooks/use-section-compare";
import { useStoreCompare } from "@/hooks/use-store-compare";
import { Link, usePathname } from "@/lib/i18n/navigation";
import {
  clearCompare,
  clearSectionCompare,
  compareHref,
  compareSectionForPath,
  isPcCompareGroup,
  sectionCompareHref,
} from "@/lib/store/compare";

/** Pages where the pill would sit on the page's own bar, or is a compare page itself. */
const HIDDEN = [
  /^\/store\/compare/,
  /^\/store\/cart/,
  /^\/store\/laptops\/compare/,
  /^\/store\/pc\/compare/,
];

const ltr = (chunks: ReactNode) => <bdi dir="ltr">{chunks}</bdi>;

/**
 * Floating "Compare (2)" pill on store pages once something is picked to compare: opens the
 * compare page; the × clears the list. On laptop pages it follows the laptop list, on PC part
 * pages the PC part list, elsewhere the phone list. Sits above the phone bottom bar, at the
 * start corner (Phone Doctor keeps the end corner).
 */
export function StoreComparePill() {
  const t = useTranslations("StoreCompare");
  const sc = useTranslations("SectionCompare");
  const pathname = usePathname();
  const phoneIds = useStoreCompare();
  const laptops = useSectionCompare("laptops");
  const pc = useSectionCompare("pc");
  const section = compareSectionForPath(pathname);
  const ids = section === "laptops" ? laptops.ids : section === "pc" ? pc.ids : phoneIds;
  if (ids.length === 0 || HIDDEN.some((re) => re.test(pathname))) return null;

  const href = section === "phones" ? compareHref(ids) : sectionCompareHref(section, ids);
  const label =
    section === "laptops"
      ? sc("pillLabelLaptops", { count: ids.length })
      : section === "pc"
        ? sc("pillLabelPc", {
            count: ids.length,
            category: isPcCompareGroup(pc.group) ? sc(`cats.${pc.group}`) : "",
          })
        : t("pillLabel", { count: ids.length });
  const clear = () => (section === "phones" ? clearCompare() : clearSectionCompare(section));

  return (
    <div className="store-in fixed start-4 bottom-[calc(4.75rem+env(safe-area-inset-bottom))] z-40 inline-flex items-center rounded-full bg-[#2b0f1c] text-white shadow-lift md:start-6 md:bottom-6">
      <Link
        href={href}
        prefetch={false}
        aria-label={label}
        className="inline-flex min-h-11 items-center gap-2 rounded-full ps-4 pe-2 text-[14px] font-semibold outline-none focus-visible:ring-2 focus-visible:ring-[#d8f500]"
      >
        <GitCompareArrows aria-hidden className="size-4" />
        <span>{t.rich("pill", { count: ids.length, n: ltr })}</span>
      </Link>
      <button
        type="button"
        aria-label={t("clear")}
        onClick={clear}
        className="me-1 grid size-9 place-items-center rounded-full text-white/75 outline-none hover:bg-white/10 hover:text-white focus-visible:ring-2 focus-visible:ring-[#d8f500]"
      >
        <X aria-hidden className="size-4" />
      </button>
    </div>
  );
}
