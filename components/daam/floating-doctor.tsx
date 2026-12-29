"use client";

import { useEffect, useState } from "react";
import { Stethoscope } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/lib/i18n/navigation";

/** Pages that already have their own bottom bar or are Phone Doctor itself. */
const HIDDEN = [
  /^\/phone-doctor/,
  /^\/sell/,
  /^\/listing\//,
  /^\/store\/cart/,
  // Checkout: keep the card form and Pay button clear.
  /^\/store\/checkout/,
  // Case studio: its controls fill the bottom of the screen.
  /^\/store\/cases/,
  // Laptops and PC parts have their own finders (laptop finder, PC build helper).
  /^\/store\/laptops/,
  /^\/store\/pc/,
  // Store product pages: the buy box and its sticky bar sit where the button would.
  /^\/store\/[^/]+-box-[a-z0-9]+$/,
];

/**
 * True while any element marked `data-doctor-scene` (a section with its own Phone Doctor call,
 * e.g. the home page's black scene) is on screen, so the floating button does not sit beside it.
 */
function useDoctorSceneInView(pathname: string) {
  const [inView, setInView] = useState(false);
  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    const visible = new Set<Element>();
    const watched = new Set<Element>();
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) visible.add(entry.target);
        else visible.delete(entry.target);
      }
      setInView(visible.size > 0);
    });
    const scan = () => {
      document.querySelectorAll("[data-doctor-scene]").forEach((scene) => {
        if (watched.has(scene)) return;
        watched.add(scene);
        observer.observe(scene);
      });
    };
    scan();
    // A page can stream in after its loading screen: pick up scenes that arrive later.
    const content = document.getElementById("content") ?? document.body;
    const mutations = new MutationObserver(scan);
    mutations.observe(content, { childList: true, subtree: true });
    return () => {
      mutations.disconnect();
      observer.disconnect();
      setInView(false);
    };
  }, [pathname]);
  return inView;
}

/**
 * Floating Phone Doctor button: sits above the mobile bottom bar (bottom-end corner on desktop),
 * floats gently and opens "Which phone should I buy?". Motion is off with reduced motion.
 * It steps aside (fix-market.css, [data-tucked]) while a section with its own Phone Doctor call
 * is on screen.
 */
export function FloatingDoctor() {
  const t = useTranslations("PhoneFinder");
  const pathname = usePathname();
  const tucked = useDoctorSceneInView(pathname);
  if (HIDDEN.some((re) => re.test(pathname))) return null;
  return (
    <Link
      href="/phone-doctor"
      prefetch={false}
      aria-label={t("fab")}
      data-tucked={tucked ? "true" : undefined}
      aria-hidden={tucked || undefined}
      tabIndex={tucked ? -1 : undefined}
      className="floating-doctor fixed end-4 bottom-[calc(4.75rem+env(safe-area-inset-bottom))] z-40 inline-flex items-center gap-2 rounded-full border border-border bg-lime px-4 py-3 font-display text-sm font-bold text-ink shadow-lift md:end-6 md:bottom-6"
    >
      <Stethoscope aria-hidden className="size-5" />
      <span className="hidden sm:inline">{t("fab")}</span>
    </Link>
  );
}
