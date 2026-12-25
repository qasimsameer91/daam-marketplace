"use client";

import { Stethoscope } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/lib/i18n/navigation";

/**
 * Small hand-off from the sell wizard to Phone Doctor. Opens in a new tab so the seller's
 * wizard (and its photos, which aren't autosaved) stays where it is.
 */
export function DoctorSellLink() {
  const t = useTranslations("PhoneDoctor.sellLink");
  return (
    <div className="flex flex-wrap items-center gap-3 rounded-card border-2 border-border bg-muted/60 p-3 text-sm">
      <Stethoscope aria-hidden className="size-5 shrink-0" />
      <div className="flex min-w-0 flex-1 flex-col">
        <span className="font-semibold">{t("title")}</span>
        <span className="text-muted-foreground">{t("body")}</span>
      </div>
      <Link
        href="/phone-doctor"
        target="_blank"
        prefetch={false}
        className="inline-flex min-h-11 items-center border-2 border-ink bg-lime px-4 font-semibold text-ink"
      >
        {t("cta")}
      </Link>
    </div>
  );
}
