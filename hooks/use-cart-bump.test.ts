import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { addToCart, CART_KEY, setQty } from "@/lib/store/cart";
import { holdCartBump, isCartBumpHeld, releaseCartBump } from "@/lib/store/cart-land";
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

  it("waits for the landing while the add-to-cart signature holds the bump", () => {
    const { result } = renderHook(() => useCartBump());
    act(() => {
      holdCartBump();
      addToCart(phone);
    });
    expect(result.current).toBe(0);
    expect(isCartBumpHeld()).toBe(true);
    act(() => releaseCartBump());
    expect(result.current).toBe(1);
    expect(isCartBumpHeld()).toBe(false);
    // A landing with nothing added (already in the cart) does not bump.
    act(() => {
      holdCartBump();
      addToCart(phone);
      releaseCartBump();
    });
    expect(result.current).toBe(1);
  });
});
