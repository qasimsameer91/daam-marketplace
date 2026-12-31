import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { addToCart, removeFromCart, sanitizeCart, type CartItem } from "@/lib/domain/cart";
import { STORAGE_KEYS, readJSON, writeJSON } from "@/lib/storage";

interface CartValue {
  items: CartItem[];
  ready: boolean;
  has: (id: string) => boolean;
  add: (item: CartItem) => void;
  remove: (id: string) => void;
}
const CartContext = createContext<CartValue | null>(null);

/** The cart on this device (checkout is on the website in v1). */
export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    void readJSON<unknown>(STORAGE_KEYS.cart, []).then((raw) => {
      setItems(sanitizeCart(raw));
      setReady(true);
    });
  }, []);
  const update = useCallback((fn: (prev: CartItem[]) => CartItem[]) => {
    setItems((prev) => {
      const next = fn(prev);
      void writeJSON(STORAGE_KEYS.cart, next);
      return next;
    });
  }, []);
  const value = useMemo<CartValue>(
    () => ({
      items,
      ready,
      has: (id) => items.some((i) => i.id === id),
      add: (item) => update((p) => addToCart(p, item)),
      remove: (id) => update((p) => removeFromCart(p, id)),
    }),
    [items, ready, update],
  );
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartValue {
  const v = useContext(CartContext);
  if (!v) throw new Error("useCart outside CartProvider");
  return v;
}
