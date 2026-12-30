/** Browser checks shared by the store home's motion components (client only). */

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
