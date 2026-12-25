/** Daam Store cart, kept in this browser only (no account needed). */
export interface CartItem {
  id: string;
  name: string;
  price: number;
  image: string | null;
  href: string;
  qty: number;
}

export const CART_KEY = "daam-cart-v2";
export const CART_EVENT = "daam-cart-change";

export function readCart(): CartItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(CART_KEY);
    const items = raw ? (JSON.parse(raw) as CartItem[]) : [];
    return Array.isArray(items) ? items.filter((i) => i && typeof i.id === "string") : [];
  } catch {
    return [];
  }
}

export function writeCart(items: CartItem[]) {
  try {
    window.localStorage.setItem(CART_KEY, JSON.stringify(items));
  } catch {
    /* private mode / blocked storage */
  }
  window.dispatchEvent(new Event(CART_EVENT));
}

export function addToCart(item: Omit<CartItem, "qty">) {
  const items = readCart();
  if (items.some((i) => i.id === item.id)) return;
  writeCart([...items, { ...item, qty: 1 }]);
}

export function setQty(id: string, qty: number) {
  writeCart(
    readCart()
      .map((i) => (i.id === id ? { ...i, qty: Math.max(0, Math.min(5, qty)) } : i))
      .filter((i) => i.qty > 0),
  );
}

export function cartCount(items: CartItem[]): number {
  return items.reduce((n, i) => n + i.qty, 0);
}

export function cartTotal(items: CartItem[]): number {
  return items.reduce((n, i) => n + i.price * i.qty, 0);
}
