/** Daam Store cart, kept in this browser only (no account needed). */
export interface CartItem {
  /** Line id: the phone id, plus the chosen variant and colour when the phone has them. */
  id: string;
  name: string;
  price: number;
  image: string | null;
  href: string;
  qty: number;
  /** Chosen colour name ("Shadow Black"). Older cart lines have none. */
  color?: string;
  /** Swatch colour for `color` (#RRGGBB), when known. */
  colorHex?: string | null;
  /** Chosen RAM/storage ("8GB / 256GB"). Older cart lines have none. */
  variant?: string;
}

export const CART_KEY = "daam-cart-v2";
/** Most of one phone per order line. */
export const MAX_QTY = 5;
export const CART_EVENT = "daam-cart-change";

export function readCart(): CartItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(CART_KEY);
    const items = raw ? (JSON.parse(raw) as CartItem[]) : [];
    return Array.isArray(items)
      ? items
          .filter((i) => i && typeof i.id === "string" && !isRetiredCaseLine(i))
          .map(cleanOptions)
      : [];
  } catch {
    return [];
  }
}

/**
 * Daam no longer sells phone cases (owner, 31 Dec 2026). Carts saved before that may still hold
 * leather or custom case lines (`leather-…`, `case-…`, `custom-case-…`, or a link to the old
 * /store/cases pages); reading the cart drops them without a message.
 */
export function isRetiredCaseLine(item: Pick<CartItem, "id"> & { href?: unknown }): boolean {
  if (/^(leather|case|custom-case)-/.test(item.id)) return true;
  return typeof item.href === "string" && /^(\/(en|ur))?\/store\/cases(\/|\?|#|$)/.test(item.href);
}

/** True for a phone line; laptop and PC-part lines link under /store/laptops or /store/pc. */
export function isPhoneLine(item: Pick<CartItem, "href">): boolean {
  return !/^(\/(en|ur))?\/store\/(laptops|pc)(\/|\?|#|$)/.test(item.href);
}

/** Keep a line's colour/variant only when they're well-formed (older lines have none). */
function cleanOptions(item: CartItem): CartItem {
  const { color, colorHex, variant, ...rest } = item;
  const out: CartItem = { ...rest };
  if (typeof color === "string" && color.trim()) out.color = color.trim().slice(0, 60);
  if (typeof colorHex === "string" && /^#[0-9a-f]{6}$/i.test(colorHex)) out.colorHex = colorHex;
  if (typeof variant === "string" && variant.trim()) out.variant = variant.trim().slice(0, 40);
  return out;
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
      .map((i) => (i.id === id ? { ...i, qty: Math.max(0, Math.min(MAX_QTY, qty)) } : i))
      .filter((i) => i.qty > 0),
  );
}

export function cartCount(items: CartItem[]): number {
  return items.reduce((n, i) => n + i.qty, 0);
}

export function cartTotal(items: CartItem[]): number {
  return items.reduce((n, i) => n + i.price * i.qty, 0);
}

export interface CartSummary {
  /** Phones in the cart (sum of quantities). */
  count: number;
  /** Sum of price × quantity. Delivery is not known until checkout, so it is not added. */
  subtotal: number;
}

export function cartSummary(items: CartItem[]): CartSummary {
  return { count: cartCount(items), subtotal: cartTotal(items) };
}

export function lineTotal(item: Pick<CartItem, "price" | "qty">): number {
  return item.price * item.qty;
}

/** Put `item` back at `index` (for Undo after a remove). Replaces a line with the same id. */
export function insertCartItem(items: CartItem[], item: CartItem, index: number): CartItem[] {
  const rest = items.filter((i) => i.id !== item.id);
  const at = Math.max(0, Math.min(Math.trunc(index), rest.length));
  return [...rest.slice(0, at), item, ...rest.slice(at)];
}

/** Remove a line; returns what was removed and where, so it can be restored. */
export function removeFromCart(id: string): { item: CartItem; index: number } | null {
  const items = readCart();
  const index = items.findIndex((i) => i.id === id);
  if (index === -1) return null;
  writeCart(items.filter((i) => i.id !== id));
  return { item: items[index]!, index };
}

export function restoreCartItem(item: CartItem, index: number) {
  writeCart(insertCartItem(readCart(), item, index));
}
