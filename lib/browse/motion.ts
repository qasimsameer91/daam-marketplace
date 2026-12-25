import type { CSSProperties } from "react";
import { MAX_STAGGERED_ITEMS } from "@/lib/motion";

/**
 * Daam browse motion helpers (marketplace home, /phones, /brands, listing pages, bottom nav).
 * Same system as the Daam Store motion (lib/store/motion.ts): the animations are CSS-only
 * (the "Daam browse motion" block in app/globals.css), so browse pages don't load a motion
 * runtime for them. These helpers only set the CSS custom properties the classes read;
 * reduced motion is handled in CSS.
 */

/** Items that animate on load (`browse-in`); later items reveal on scroll (`browse-scroll-in`). */
export const BROWSE_LOAD_ITEMS = MAX_STAGGERED_ITEMS;

/** Default grid width used to offset a scroll reveal so a row cascades. */
const DEFAULT_COLUMNS = 4;

/** `--i` for a load stagger (30ms apart in CSS), capped at 8 items (plan §14). */
export function browseStagger(index: number): CSSProperties {
  const i = Math.min(Math.max(Math.trunc(index), 0), MAX_STAGGERED_ITEMS - 1);
  return { "--i": i } as CSSProperties;
}

/** `--col` for a scroll reveal, so each card in a row starts a little later. */
export function browseColumn(index: number, columns = DEFAULT_COLUMNS): CSSProperties {
  const cols = Math.max(Math.trunc(columns), 1);
  return { "--col": Math.max(Math.trunc(index), 0) % cols } as CSSProperties;
}

/**
 * Class + style for the n-th card of an above-the-fold grid: the first 8 fade/rise in on load,
 * the rest fade/rise as they scroll into view.
 */
export function browseReveal(
  index: number,
  columns = DEFAULT_COLUMNS,
): { className: string; style: CSSProperties } {
  if (index < BROWSE_LOAD_ITEMS) return { className: "browse-in", style: browseStagger(index) };
  return { className: "browse-scroll-in", style: browseColumn(index, columns) };
}

/** Class + style for a card in a below-the-fold grid: every card reveals on scroll. */
export function browseScrollReveal(
  index: number,
  columns = DEFAULT_COLUMNS,
): { className: string; style: CSSProperties } {
  return { className: "browse-scroll-in", style: browseColumn(index, columns) };
}

/**
 * Columns the bottom-nav pill has to travel from the previous tab to the new one (`--from`).
 * 0 when there is no previous or no new tab (index -1): the pill then just appears.
 */
export function tabTravel(previous: number, next: number): number {
  if (previous < 0 || next < 0) return 0;
  return previous - next;
}

/**
 * Key for the browse results grid. It changes when a filter or the sort changes (not the text
 * query), so the grid remounts and the cards cascade in again; while typing, only new cards
 * animate in.
 */
export function resultsMotionKey(filters: object): string {
  return Object.entries(filters)
    .filter(([key]) => key !== "q")
    .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
    .map(([key, value]) => `${key}=${String(value)}`)
    .join("&");
}
