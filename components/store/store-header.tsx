import { ShieldCheck } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/lib/i18n/navigation";

/** Daam Store bar: the store's own mark, shown on every store page instead of marketplace chrome. */
export function StoreHeader() {
  const t = useTranslations("DaamStore");
  return (
    <div className="flex items-center justify-between gap-3 border-2 border-ink bg-ink px-4 py-3 text-paper md:px-6">
      <Link
        href="/phones/box-packed"
        className="flex min-h-11 items-center gap-3 outline-none focus-visible:ring-2 focus-visible:ring-lime"
      >
        <span className="flex size-10 items-center justify-center bg-lime text-ink">
          <ShieldCheck aria-hidden className="size-5" />
        </span>
        <span className="flex flex-col leading-tight">
          <span className="font-display text-[18px] font-extrabold tracking-[-0.4px]">
            {t("storeName")}
          </span>
          <span className="text-[11px] font-bold tracking-[1.5px] text-lime uppercase">
            {t("official")}
          </span>
        </span>
      </Link>
      <Link
        href="/phones/box-packed"
        className="inline-flex min-h-11 items-center border border-paper/30 px-3 text-[13px] font-semibold hover:bg-paper/10"
      >
        {t("allNewMobiles")}
      </Link>
    </div>
  );
}
