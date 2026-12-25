/**
 * Lets the add-to-cart signature delay the cart badge bounce until the flying photo lands.
 * The cart itself is written straight away (nothing is lost if the page changes mid-flight);
 * only the bump animation waits. `useCartBump` reads this.
 */
export const CART_LAND_EVENT = "daam-cart-land";

let held = 0;

/** Call before writing the cart; the next growth bumps the badge on `releaseCartBump()`. */
export function holdCartBump() {
  held += 1;
}

/** The photo has landed (or the flight was cancelled): bounce the badge now. */
export function releaseCartBump() {
  if (held > 0) held -= 1;
  if (typeof window !== "undefined") window.dispatchEvent(new Event(CART_LAND_EVENT));
}

export function isCartBumpHeld(): boolean {
  return held > 0;
}
