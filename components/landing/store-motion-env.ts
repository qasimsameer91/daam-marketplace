/** Browser helpers shared by the store home's motion components (client only). */
import { type CoverRange, rangeProgress } from "@/lib/landing/store-motion";

/** CSS scroll-driven animations (Chrome/Edge 115+, Safari 26+). */
export function supportsScrollTimeline(): boolean {
  return (
    typeof CSS !== "undefined" &&
    typeof CSS.supports === "function" &&
    CSS.supports("animation-timeline: view()")
  );
}

/** False under the OS reduced-motion setting or the site's own reduced-motion toggle. */
export function motionAllowed(el: Element): boolean {
  return (
    typeof window.matchMedia === "function" &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches &&
    document.documentElement.dataset.reducedMotion !== "true" &&
    !el.closest('[data-reduced-motion="true"]')
  );
}

/**
 * Scroll fallback for browsers without CSS scroll-driven animations (older iOS Safari): on every
 * scroll frame, sets `--sm-p` (0–1, how far through `range` it is) on each box, from the box's
 * own position, exactly like `animation-range: cover …` would. Does nothing where CSS can do
 * it or motion is reduced. Returns a cleanup function.
 */
export function driveScrollProgress(boxes: HTMLElement[], range: CoverRange): () => void {
  const first = boxes[0];
  if (!first || supportsScrollTimeline() || !motionAllowed(first)) return () => {};
  let frame = 0;
  const update = () => {
    frame = 0;
    const vh = window.innerHeight;
    for (const box of boxes) {
      const r = box.getBoundingClientRect();
      box.style.setProperty("--sm-p", rangeProgress(r.top, r.height, vh, range).toFixed(4));
    }
  };
  const onScroll = () => {
    if (!frame) frame = requestAnimationFrame(update);
  };
  update();
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll, { passive: true });
  return () => {
    window.removeEventListener("scroll", onScroll);
    window.removeEventListener("resize", onScroll);
    if (frame) cancelAnimationFrame(frame);
  };
}
