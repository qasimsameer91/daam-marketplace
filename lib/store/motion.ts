import type { CSSProperties } from "react";
import { MAX_STAGGERED_ITEMS } from "@/lib/motion";

/**
 * Daam Store motion helpers. The store's animations are CSS-only (classes in app/globals.css),
 * so store pages never load the motion runtime; these only set the CSS custom properties the
 * classes read. Reduced motion is handled in CSS.
 */

/** Items that animate on load (`store-in`); later items reveal on scroll (`store-scroll-in`). */
export const STORE_LOAD_ITEMS = MAX_STAGGERED_ITEMS;

/** Grid columns used to offset the scroll reveal so a row cascades instead of popping at once. */
const SCROLL_COLUMNS = 4;

/** `--i` for a load stagger (30ms apart in CSS), capped at 8 items (plan §14). */
export function storeStagger(index: number): CSSProperties {
  const i = Math.min(Math.max(Math.trunc(index), 0), MAX_STAGGERED_ITEMS - 1);
  return { "--i": i } as CSSProperties;
}

/** `--col` for a scroll reveal (`store-scroll-in`), so each card in a row starts a little later. */
export function storeColumn(index: number): CSSProperties {
  return { "--col": Math.max(Math.trunc(index), 0) % SCROLL_COLUMNS } as CSSProperties;
}

/** Class + style for the n-th card of a store grid: load stagger first, then scroll reveal. */
export function storeReveal(index: number): { className: string; style: CSSProperties } {
  if (index < STORE_LOAD_ITEMS) return { className: "store-in", style: storeStagger(index) };
  return { className: "store-scroll-in", style: storeColumn(index) };
}
