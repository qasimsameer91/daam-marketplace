"use client";

import { GitCompareArrows, X } from "lucide-react";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { useStoreCompare } from "@/hooks/use-store-compare";
import { Link, usePathname } from "@/lib/i18n/navigation";
import { clearCompare, compareHref } from "@/lib/store/compare";

/** Pages where the pill would sit on the page's own bar, or is the compare page itself. */
const HIDDEN = [/^\/store\/compare/, /^\/store\/cart/];

const ltr = (chunks: ReactNode) => <bdi dir="ltr">{chunks}</bdi>;

/**
 * Floating "Compare (2)" pill on store pages once a phone is picked to compare: opens the
 * compare page; the × clears the list. Sits above the phone bottom bar, at the start corner
 * (Phone Doctor keeps the end corner).
 */
export function StoreComparePill() {
  const t = useTranslations("StoreCompare");
  const pathname = usePathname();
  const ids = useStoreCompare();
  if (ids.length === 0 || HIDDEN.some((re) => re.test(pathname))) return null;

  return (
    <div className="store-in fixed start-4 bottom-[calc(4.75rem+env(safe-area-inset-bottom))] z-40 inline-flex items-center rounded-full bg-[#2b0f1c] text-white shadow-lift md:start-6 md:bottom-6">
      <Link
        href={compareHref(ids)}
        prefetch={false}
        aria-label={t("pillLabel", { count: ids.length })}
        className="inline-flex min-h-11 items-center gap-2 rounded-full ps-4 pe-2 text-[14px] font-semibold outline-none focus-visible:ring-2 focus-visible:ring-[#d8f500]"
      >
        <GitCompareArrows aria-hidden className="size-4" />
        <span>{t.rich("pill", { count: ids.length, n: ltr })}</span>
      </Link>
      <button
        type="button"
        aria-label={t("clear")}
        onClick={clearCompare}
        className="me-1 grid size-9 place-items-center rounded-full text-white/75 outline-none hover:bg-white/10 hover:text-white focus-visible:ring-2 focus-visible:ring-[#d8f500]"
      >
        <X aria-hidden className="size-4" />
      </button>
    </div>
  );
}
