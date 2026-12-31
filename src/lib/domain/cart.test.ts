import { describe, expect, it } from "vitest";
import { addToCart, cartTotal, removeFromCart, sanitizeCart, type CartItem } from "./cart";

const a: CartItem = { id: "a", name: "A", pricePkr: 1000, image: null, webPath: "/store/a" };
const b: CartItem = { id: "b", name: "B", pricePkr: 0, image: "https://x/y.webp", webPath: "/store/b" };

describe("cart", () => {
  it("adds once and removes", () => {
    const one = addToCart([], a);
    expect(addToCart(one, a)).toHaveLength(1);
    expect(removeFromCart(addToCart(one, b), "a")).toEqual([b]);
  });
  it("totals known prices only", () => {
    expect(cartTotal([a, b])).toBe(1000);
  });
  it("drops bad stored rows", () => {
    expect(sanitizeCart([a, { id: 1 }, { ...b, webPath: "https://evil" }, { ...b, image: "javascript:x" }])).toEqual([
      a,
      { ...b, image: null },
    ]);
    expect(sanitizeCart("nope")).toEqual([]);
  });
});
