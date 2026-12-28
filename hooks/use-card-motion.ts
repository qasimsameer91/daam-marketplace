"use client";

import { useMemo } from "react";

const CARD = ".store-card";
const HOLD_MS = 320;
let holdTimer: ReturnType<typeof setTimeout> | null = null;

function cardFrom(target: EventTarget | null): HTMLElement | null {
  return target instanceof Element ? (target.closest(CARD) as HTMLElement | null) : null;
}

function reducedMotion(): boolean {
  return (
    document.documentElement.dataset.reducedMotion === "true" ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

/**
 * Pointer handlers for a grid of `.store-card`s, attached once to the grid (event delegation):
 * - mouse/trackpad: the card tilts a few degrees toward the pointer and a soft light follows it
 *   (CSS reads --rx, --ry, --mx, --my);
 * - touch: holding a card for a moment shows its second photo (data-peek), letting go hides it.
 * Nothing runs with reduced motion.
 */
export function useCardMotion() {
  return useMemo(
    () => ({
      onPointerMove(e: React.PointerEvent) {
        if (e.pointerType !== "mouse" || reducedMotion()) return;
        const card = cardFrom(e.target);
        if (!card) return;
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width;
        const y = (e.clientY - r.top) / r.height;
        card.style.setProperty("--ry", `${((x - 0.5) * 7).toFixed(2)}deg`);
        card.style.setProperty("--rx", `${((0.5 - y) * 6).toFixed(2)}deg`);
        card.style.setProperty("--mx", `${(x * 100).toFixed(1)}%`);
        card.style.setProperty("--my", `${(y * 100).toFixed(1)}%`);
      },
      onPointerOut(e: React.PointerEvent) {
        const card = cardFrom(e.target);
        if (!card || card.contains(e.relatedTarget as Node | null)) return;
        card.style.removeProperty("--rx");
        card.style.removeProperty("--ry");
      },
      onPointerDown(e: React.PointerEvent) {
        if (e.pointerType === "mouse" || reducedMotion()) return;
        const card = cardFrom(e.target);
        if (!card) return;
        if (holdTimer) clearTimeout(holdTimer);
        holdTimer = setTimeout(() => card.setAttribute("data-peek", ""), HOLD_MS);
      },
      onPointerUp: clearPeek,
      onPointerCancel: clearPeek,
    }),
    [],
  );
}

function clearPeek(e: React.PointerEvent) {
  if (holdTimer) clearTimeout(holdTimer);
  holdTimer = null;
  const card = cardFrom(e.target);
  if (card?.hasAttribute("data-peek")) setTimeout(() => card.removeAttribute("data-peek"), 450);
}
