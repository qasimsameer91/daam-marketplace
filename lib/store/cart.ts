/** Daam Store cart: ids of store phones, kept in this browser only. */
export const CART_KEY = "daam-cart";

export function readCart(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(CART_KEY);
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

export function writeCart(ids: string[]) {
  try {
    window.localStorage.setItem(CART_KEY, JSON.stringify(ids));
  } catch {
    /* private mode / blocked storage — cart stays in-memory only */
  }
}
