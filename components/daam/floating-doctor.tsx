"use client";

import { Stethoscope } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/lib/i18n/navigation";

/** Pages that already have their own bottom bar or are Phone Doctor itself. */
const HIDDEN = [/^\/phone-doctor/, /^\/sell/, /^\/listing\//, /^\/store\/cart/];

/**
 * Floating Phone Doctor button: sits above the mobile bottom bar (bottom-end corner on desktop),
 * floats gently and opens "Which phone should I buy?". Motion is off with reduced motion.
 */
export function FloatingDoctor() {
  const t = useTranslations("PhoneFinder");
  const pathname = usePathname();
  if (HIDDEN.some((re) => re.test(pathname))) return null;
  return (
    <Link
      href="/phone-doctor"
      prefetch={false}
      aria-label={t("fab")}
      className="floating-doctor fixed end-4 bottom-[calc(4.75rem+env(safe-area-inset-bottom))] z-40 inline-flex items-center gap-2 rounded-full border-2 border-ink bg-lime px-4 py-3 font-display text-sm font-bold text-ink shadow-[0_6px_0_0_var(--color-ink)] md:end-6 md:bottom-6"
    >
      <Stethoscope aria-hidden className="size-5" />
      <span className="hidden sm:inline">{t("fab")}</span>
    </Link>
  );
}
