/**
 * Normal price of one custom case, in whole PKR.
 *
 * The owner hasn't set custom case prices yet, so this list is empty and every case reads as
 * "price coming soon" (ordering stays off, in the single and the couple studio alike). When the
 * owner sets them, add one integer price per material here; a couple set is then simply the two
 * cases' prices added together (`pairPrice` in case-couple.ts).
 */

import type { CaseMaterialId } from "@/lib/store/case-materials";

export const CUSTOM_CASE_PRICES: Readonly<Partial<Record<CaseMaterialId, number>>> = {};

/** One case's price, or null while none is set. */
export function customCasePrice(
  material: CaseMaterialId,
  prices: Readonly<Partial<Record<CaseMaterialId, number>>> = CUSTOM_CASE_PRICES,
): number | null {
  const p = prices[material];
  return typeof p === "number" && Number.isInteger(p) && p > 0 ? p : null;
}
