"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

/**
 * Apple-style scroll motion for the whole site, matching the landing page: headings and
 * sections fade up softly as they come into view. Content is never hidden without JS
 * (the class that hides it is only added here), and reduced motion turns it off.
 * The landing page (.ap) runs its own GSAP motion, so it is skipped.
 */
const SELECTOR = [
  "main h1",
  "main h2",
  "main section",
  "#content h1",
  "#content h2",
  "#content section",
  "#store-content h1",
  "#store-content h2",
  "#store-content section",
].join(",");

const SKIP = '[class*="store-in"], [class*="scroll-in"], .reveal-on-load, .store-card, .rise';

export function SiteRise() {
  const path = usePathname();

  useEffect(() => {
    const root = document.documentElement;
    if (
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      root.dataset.reducedMotion === "true" ||
      !("IntersectionObserver" in window)
    ) {
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add("rise-in");
            io.unobserve(e.target);
          }
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
    );
    const seen = new WeakSet<Element>();
    const scan = () => {
      for (const el of document.querySelectorAll(SELECTOR)) {
        if (seen.has(el) || el.closest(".ap, [data-no-rise], dialog, [role=dialog]")) continue;
        // Leave alone anything that already has its own entrance motion.
        if (el.matches(SKIP) || el.closest(SKIP)) continue;
        seen.add(el);
        // Anything already on screen shows at once; only what is below the fold waits to rise.
        const r = el.getBoundingClientRect();
        if (r.top < window.innerHeight * 0.92) continue;
        el.classList.add("rise");
        io.observe(el);
      }
    };
    scan();
    let raf = 0;
    const mo = new MutationObserver(() => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(scan);
    });
    mo.observe(document.body, { childList: true, subtree: true });
    return () => {
      cancelAnimationFrame(raf);
      mo.disconnect();
      io.disconnect();
    };
  }, [path]);

  return null;
}
