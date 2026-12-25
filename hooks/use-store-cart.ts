"use client";

import { useEffect, useState } from "react";
import { CART_EVENT, CART_KEY, readCart, type CartItem } from "@/lib/store/cart";

/** Live Daam Store cart: updates when any store component (or another tab) changes it. */
export function useStoreCart(): CartItem[] {
  const [items, setItems] = useState<CartItem[]>([]);
  useEffect(() => {
    const sync = () => setItems(readCart());
    sync();
    const onStorage = (e: StorageEvent) => {
      if (e.key === CART_KEY) sync();
    };
    window.addEventListener(CART_EVENT, sync);
    window.addEventListener("storage", onStorage);
    return () => {
      window.removeEventListener(CART_EVENT, sync);
      window.removeEventListener("storage", onStorage);
    };
  }, []);
  return items;
}
