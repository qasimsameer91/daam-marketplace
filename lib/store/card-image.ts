import { DAAM_CARD_CUTOUTS } from "@/lib/mock/daam-card-cutouts";

export { isCutout } from "@/lib/store/cutout";

/**
 * The photo a grid card shows: the background-free cut-out when one exists, else the original.
 * Product pages and the photo viewer always use the original photos.
 *
 * Call this on the server (pages, server components, route handlers) and hand the result to
 * client components: the cut-out map is large and should not ship in client JavaScript. Client
 * components style a photo with `isCutout` from lib/store/cutout.ts.
 */
export function cardImage(
  src: string | null | undefined,
  cutouts: Readonly<Record<string, string>> = DAAM_CARD_CUTOUTS,
): string | null {
  if (!src) return null;
  return Object.hasOwn(cutouts, src) ? (cutouts[src] ?? src) : src;
}
