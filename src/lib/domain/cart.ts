/**
 * The app's cart (v1): a list on this device. Checkout is on the website, so the cart hands each
 * phone over to its website page. Pure helpers, unit-tested.
 */
export interface CartItem {
  /** Store phone slugId. */
  id: string;
  name: string;
  pricePkr: number;
  image: string | null;
  webPath: string;
}

export function addToCart(items: CartItem[], item: CartItem): CartItem[] {
  return items.some((i) => i.id === item.id) ? items : [...items, item];
}
export function removeFromCart(items: CartItem[], id: string): CartItem[] {
  return items.filter((i) => i.id !== id);
}
export function cartTotal(items: CartItem[]): number {
  return items.reduce((sum, i) => sum + (Number.isFinite(i.pricePkr) && i.pricePkr > 0 ? i.pricePkr : 0), 0);
}
export function sanitizeCart(raw: unknown): CartItem[] {
  if (!Array.isArray(raw)) return [];
  const out: CartItem[] = [];
  for (const r of raw) {
    if (!r || typeof r !== "object") continue;
    const o = r as Record<string, unknown>;
    if (typeof o.id !== "string" || typeof o.name !== "string" || typeof o.webPath !== "string") continue;
    if (!o.webPath.startsWith("/")) continue;
    out.push({
      id: o.id,
      name: o.name,
      pricePkr: typeof o.pricePkr === "number" && Number.isFinite(o.pricePkr) ? Math.round(o.pricePkr) : 0,
      image: typeof o.image === "string" && /^https:\/\//.test(o.image) ? o.image : null,
      webPath: o.webPath,
    });
  }
  return out.slice(0, 50);
}
