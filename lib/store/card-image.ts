import { DAAM_CARD_CUTOUTS } from "@/lib/mock/daam-card-cutouts";

/**
 * The photo a grid card shows: the background-free cut-out when one exists, else the original.
 * Product pages and the photo viewer always use the original photos.
 */
export function cardImage(
  src: string | null | undefined,
  cutouts: Readonly<Record<string, string>> = DAAM_CARD_CUTOUTS,
): string | null {
  if (!src) return null;
  return Object.hasOwn(cutouts, src) ? (cutouts[src] ?? src) : src;
}

/** True when `src` is a background-free cut-out (cards then show it on white, uncropped). */
export function isCutout(src: string | null | undefined): boolean {
  return Boolean(src && /\.cut\.webp$/.test(src));
}
