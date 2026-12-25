"use client";

import { useEffect, useState } from "react";
import { CART_EVENT, CART_KEY, cartCount, readCart } from "@/lib/store/cart";

/**
 * Counts how many times the store cart has grown since mount, so the cart icon can wiggle and
 * its badge can bounce when an item is added. The first read is the baseline, so a page load
 * with items already in the cart doesn't animate; removing items doesn't either.
 */
export function useCartBump(): number {
  const [bump, setBump] = useState(0);
  useEffect(() => {
    let prev = cartCount(readCart());
    const check = () => {
      const next = cartCount(readCart());
      if (next > prev) setBump((b) => b + 1);
      prev = next;
    };
    const onStorage = (e: StorageEvent) => {
      if (e.key === CART_KEY) check();
    };
    window.addEventListener(CART_EVENT, check);
    window.addEventListener("storage", onStorage);
    return () => {
      window.removeEventListener(CART_EVENT, check);
      window.removeEventListener("storage", onStorage);
    };
  }, []);
  return bump;
}
