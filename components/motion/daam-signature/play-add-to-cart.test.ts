import { afterEach, describe, expect, it, vi } from "vitest";
import { isCartBumpHeld } from "@/lib/store/cart-land";
import { playAddToCartSignature } from "./play-add-to-cart";

function mockReducedMotion(reduce: boolean) {
  vi.stubGlobal(
    "matchMedia",
    vi.fn((q: string) => ({ matches: reduce && q.includes("reduce"), media: q })),
  );
}

function card() {
  document.body.innerHTML = `
    <article data-signature-card>
      <a data-signature-image><img src="/p.webp" alt=""></a>
      <span data-signature-price class="daam-shine-host">Rs 1</span>
      <button type="button">Add</button>
    </article>
    <span data-cart-target="1"></span>`;
  return document.querySelector("button") as HTMLButtonElement;
}

describe("playAddToCartSignature", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    document.body.innerHTML = "";
  });

  it("always writes the cart, even when nothing can animate (jsdom has no layout)", () => {
    mockReducedMotion(false);
    const add = vi.fn();
    playAddToCartSignature(card(), add, { sound: false });
    expect(add).toHaveBeenCalledTimes(1);
    // No visible cart icon / no WAAPI: nothing is left holding the badge bump.
    expect(isCartBumpHeld()).toBe(false);
    expect(document.querySelector(".daam-flight")).toBeNull();
  });

  it("does not fly under reduced motion", () => {
    mockReducedMotion(true);
    const add = vi.fn();
    playAddToCartSignature(card(), add);
    expect(add).toHaveBeenCalledTimes(1);
    expect(document.querySelector(".daam-flight")).toBeNull();
    expect(isCartBumpHeld()).toBe(false);
  });
});
