import { parsePKR, PRICE_MAX_PKR, PRICE_MIN_PKR } from "./pricing";

/**
 * Buyer offers on marketplace listings (plan §8: offers live inside chat as a message of kind
 * `offer` with `offer_pkr`; the seller accepts or declines). Pure rules only: amounts are integer
 * PKR in PRICE_MIN_PKR..PRICE_MAX_PKR and never above the asking price.
 */

/** Quick-pick chips, as a percent of the asking price. */
export const OFFER_CHIP_PERCENTS = [95, 90] as const;
/** Chips are rounded to the nearest Rs 500 so they read like a price a person would say. */
export const OFFER_CHIP_STEP_PKR = 500;

export type OfferChip = { percent: number; amount: number };

/** `percent` of `askingPkr`, rounded to the nearest `step`; null if that is not a valid offer. */
export function offerChipAmount(
  askingPkr: number,
  percent: number,
  step: number = OFFER_CHIP_STEP_PKR,
): number | null {
  if (!Number.isSafeInteger(askingPkr) || askingPkr <= 0) return null;
  if (!(percent > 0 && percent < 100) || !(step > 0)) return null;
  const amount = Math.round((askingPkr * percent) / 100 / step) * step;
  return isValidOfferAmount(amount, askingPkr) && amount < askingPkr ? amount : null;
}

/** The chips for a listing: valid, below the asking price, no duplicates, highest first. */
export function offerChips(askingPkr: number): OfferChip[] {
  const seen = new Set<number>();
  const chips: OfferChip[] = [];
  for (const percent of OFFER_CHIP_PERCENTS) {
    const amount = offerChipAmount(askingPkr, percent);
    if (amount === null || seen.has(amount)) continue;
    seen.add(amount);
    chips.push({ percent, amount });
  }
  return chips.sort((a, b) => b.amount - a.amount);
}

/** Whether a listing can take offers at all (a real asking price inside the price range). */
export function canTakeOffers(askingPkr: number): boolean {
  return (
    Number.isSafeInteger(askingPkr) && askingPkr >= PRICE_MIN_PKR && askingPkr <= PRICE_MAX_PKR
  );
}

export function isValidOfferAmount(amount: number, askingPkr: number): boolean {
  return (
    Number.isSafeInteger(amount) &&
    amount >= PRICE_MIN_PKR &&
    amount <= PRICE_MAX_PKR &&
    amount <= askingPkr
  );
}

export type OfferError = "empty" | "format" | "range" | "above_asking";
export type OfferResult = { ok: true; amount: number } | { ok: false; error: OfferError };

/**
 * Validates what the buyer typed (`125000`, `Rs 1,25,000`, `1.2 lac`, `95k`, …) against the asking
 * price. An offer equal to the asking price is allowed; above it is not (they can just chat).
 */
export function validateOffer(input: string, askingPkr: number): OfferResult {
  if (!input.trim()) return { ok: false, error: "empty" };
  const amount = parsePKR(input);
  if (amount === null) return { ok: false, error: "format" };
  if (amount < PRICE_MIN_PKR || amount > PRICE_MAX_PKR) return { ok: false, error: "range" };
  if (amount > askingPkr) return { ok: false, error: "above_asking" };
  return { ok: true, amount };
}

/** Whole percent below the asking price (`95000` of `100000` → 5). 0 at the asking price. */
export function offerPercentBelow(amount: number, askingPkr: number): number {
  if (askingPkr <= 0 || amount >= askingPkr) return 0;
  return Math.round(((askingPkr - amount) / askingPkr) * 100);
}
