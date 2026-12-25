import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { addToCart, CART_KEY, setQty } from "@/lib/store/cart";
import { useCartBump } from "./use-cart-bump";

const phone = { id: "p1", name: "Phone", price: 1000, image: null, href: "/store/phone-p1" };

describe("useCartBump", () => {
  afterEach(() => window.localStorage.removeItem(CART_KEY));

  it("does not bump for items already in the cart on load", () => {
    addToCart(phone);
    const { result } = renderHook(() => useCartBump());
    expect(result.current).toBe(0);
  });

  it("bumps when the cart grows, not when it shrinks", () => {
    const { result } = renderHook(() => useCartBump());
    act(() => addToCart(phone));
    expect(result.current).toBe(1);
    act(() => setQty(phone.id, 2));
    expect(result.current).toBe(2);
    act(() => setQty(phone.id, 1));
    expect(result.current).toBe(2);
    act(() => setQty(phone.id, 0));
    expect(result.current).toBe(2);
  });
});
