/**
 * PKR price formatting, identical to the web's lib/domain/pricing.ts.
 * Prices are integer rupees. Use these two helpers everywhere; never format prices by hand.
 */
const LAKH = 100_000;
const grouping = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });

/** `Rs 125,000`. Non-integers are rounded to the nearest rupee. */
export function formatPKR(amount: number): string {
  if (!Number.isFinite(amount)) throw new RangeError(`formatPKR: invalid amount ${amount}`);
  const rounded = Math.round(amount);
  const sign = rounded < 0 ? "-" : "";
  return `${sign}Rs ${grouping.format(Math.abs(rounded))}`;
}

/** `Rs 1.25 lac` from 1 lac upwards (up to 2 decimals); below 1 lac the full figure. */
export function formatPKRShort(amount: number): string {
  if (!Number.isFinite(amount)) throw new RangeError(`formatPKRShort: invalid amount ${amount}`);
  const rounded = Math.round(amount);
  if (Math.abs(rounded) < LAKH) return formatPKR(rounded);
  const lakhs = Math.round((Math.abs(rounded) / LAKH) * 100) / 100;
  const sign = rounded < 0 ? "-" : "";
  return `${sign}Rs ${lakhs.toFixed(2).replace(/\.?0+$/, "")} lac`;
}

/** Store phones use 0 for "price not announced yet". */
export function isPriceKnown(amount: number): boolean {
  return Number.isFinite(amount) && amount > 0;
}
