"use client";

import { useEffect, useState } from "react";
import { CART_EVENT, CART_KEY, cartCount, readCart } from "@/lib/store/cart";
import { CART_LAND_EVENT, isCartBumpHeld } from "@/lib/store/cart-land";

/**
 * Counts how many times the store cart has grown since mount, so the cart icon can wiggle and
 * its badge can bounce when an item is added. The first read is the baseline, so a page load
 * with items already in the cart doesn't animate; removing items doesn't either.
 * While the add-to-cart signature holds the bump (photo still flying), the bounce waits for
 * the landing event.
 */
export function useCartBump(): number {
  const [bump, setBump] = useState(0);
  useEffect(() => {
    let prev = cartCount(readCart());
    let pending = false;
    const check = () => {
      const next = cartCount(readCart());
      if (next > prev) {
        if (isCartBumpHeld()) pending = true;
        else setBump((b) => b + 1);
      }
      prev = next;
    };
    const onLand = () => {
      if (pending && !isCartBumpHeld()) {
        pending = false;
        setBump((b) => b + 1);
      }
    };
    const onStorage = (e: StorageEvent) => {
      if (e.key === CART_KEY) check();
    };
    window.addEventListener(CART_EVENT, check);
    window.addEventListener(CART_LAND_EVENT, onLand);
    window.addEventListener("storage", onStorage);
    return () => {
      window.removeEventListener(CART_EVENT, check);
      window.removeEventListener(CART_LAND_EVENT, onLand);
      window.removeEventListener("storage", onStorage);
    };
  }, []);
  return bump;
}
