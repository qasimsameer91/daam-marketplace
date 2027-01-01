import { afterEach, describe, expect, it } from "vitest";
import {
  isPhoneLine,
  CART_KEY,
  MAX_QTY,
  cartSummary,
  insertCartItem,
  isRetiredCaseLine,
  lineTotal,
  readCart,
  removeFromCart,
  restoreCartItem,
  setQty,
  writeCart,
  type CartItem,
} from "./cart";

const item = (id: string, price: number, qty = 1): CartItem => ({
  id,
  name: `Phone ${id}`,
  price,
  image: null,
  href: `/store/${id}`,
  qty,
});

afterEach(() => window.localStorage.removeItem(CART_KEY));

describe("store cart", () => {
  it("sums count and subtotal (no delivery added)", () => {
    expect(cartSummary([])).toEqual({ count: 0, subtotal: 0 });
    expect(cartSummary([item("a", 1000, 2), item("b", 2500)])).toEqual({
      count: 3,
      subtotal: 4500,
    });
    expect(lineTotal({ price: 1200, qty: 3 })).toBe(3600);
  });

  it("caps quantity and drops a line at zero", () => {
    writeCart([item("a", 10)]);
    setQty("a", 99);
    expect(readCart()[0]!.qty).toBe(MAX_QTY);
    setQty("a", 0);
    expect(readCart()).toEqual([]);
  });

  it("puts a removed line back where it was (undo)", () => {
    writeCart([item("a", 1), item("b", 2), item("c", 3)]);
    const removed = removeFromCart("b");
    expect(removed?.index).toBe(1);
    expect(readCart().map((i) => i.id)).toEqual(["a", "c"]);
    restoreCartItem(removed!.item, removed!.index);
    expect(readCart().map((i) => i.id)).toEqual(["a", "b", "c"]);
    expect(removeFromCart("zzz")).toBeNull();
  });

  it("inserts at a clamped index without duplicating ids", () => {
    const list = [item("a", 1), item("b", 2)];
    expect(insertCartItem(list, item("c", 3), 99).map((i) => i.id)).toEqual(["a", "b", "c"]);
    expect(insertCartItem(list, item("c", 3), -4).map((i) => i.id)).toEqual(["c", "a", "b"]);
    expect(insertCartItem(list, item("a", 1, 2), 1).map((i) => i.id)).toEqual(["b", "a"]);
  });

  it("drops case lines left in carts saved before cases were removed", () => {
    window.localStorage.setItem(
      CART_KEY,
      JSON.stringify([
        item("daam-1", 1000),
        {
          ...item("leather-booklet-flip-wallet|m:iphone-15|c:black", 2500),
          href: "/store/cases/leather/booklet-flip-wallet?model=iphone-15",
        },
        { ...item("leather-slim-magsafe-leather", 3000), href: "/store/cases/leather/x" },
        item("case-glossy|m:iphone-15", 1500),
        item("custom-case-iphone-15", 1800),
        { ...item("old-line", 900), href: "/ur/store/cases?model=iphone-15" },
        item("laptop-dell-latitude-5430", 90000),
        item("pc-rtx-5060", 95000),
      ]),
    );
    expect(readCart().map((i) => i.id)).toEqual([
      "daam-1",
      "laptop-dell-latitude-5430",
      "pc-rtx-5060",
    ]);
    // Changing the cart writes it back without the case lines.
    setQty("daam-1", 2);
    expect(JSON.parse(window.localStorage.getItem(CART_KEY)!)).toHaveLength(3);
  });

  it("spots retired case lines by id or by a link to the old case pages", () => {
    expect(isRetiredCaseLine({ id: "leather-x" })).toBe(true);
    expect(isRetiredCaseLine({ id: "case-x" })).toBe(true);
    expect(isRetiredCaseLine({ id: "custom-case-x" })).toBe(true);
    expect(isRetiredCaseLine({ id: "daam-1", href: "/en/store/cases" })).toBe(true);
    expect(isRetiredCaseLine({ id: "daam-1", href: "/store/cases#studio" })).toBe(true);
    expect(isRetiredCaseLine({ id: "daam-1", href: "/store/daam-1" })).toBe(false);
    expect(isRetiredCaseLine({ id: "daam-1", href: "/store/casesx" })).toBe(false);
    expect(isRetiredCaseLine({ id: "pc-case-fan" })).toBe(false);
    expect(isRetiredCaseLine({ id: "showcase-1" })).toBe(false);
  });

  it("keeps a line's colour and variant, and old lines without them still work", () => {
    window.localStorage.setItem(
      CART_KEY,
      JSON.stringify([
        item("old", 500),
        {
          ...item("daam-1|v:8-256|c:mistblue", 1000),
          color: "Mist Blue",
          colorHex: "#9FB8D0",
          variant: "8GB / 256GB",
        },
        { ...item("bad", 10), color: 42, colorHex: "url(x)", variant: "" },
      ]),
    );
    const [old, picked, bad] = readCart();
    expect(old).toEqual(item("old", 500));
    expect(picked).toMatchObject({
      color: "Mist Blue",
      colorHex: "#9FB8D0",
      variant: "8GB / 256GB",
    });
    expect(bad).toEqual(item("bad", 10));
  });
});

describe("isPhoneLine", () => {
  it("treats laptop and PC-part lines as non-phones", () => {
    expect(isPhoneLine({ href: "/store/laptops/dell-15" })).toBe(false);
    expect(isPhoneLine({ href: "/en/store/pc/rtx-4060" })).toBe(false);
    expect(isPhoneLine({ href: "/store/samsung-galaxy-a17-box-d00owe2t" })).toBe(true);
    expect(isPhoneLine({ href: "/ur/store/laptopsx" })).toBe(true);
  });
});
