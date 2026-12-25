import { describe, expect, it } from "vitest";
import { STORE_LOAD_ITEMS, storeColumn, storeReveal, storeStagger } from "./motion";

describe("store motion helpers", () => {
  it("caps the load stagger at 8 items", () => {
    expect(storeStagger(0)).toEqual({ "--i": 0 });
    expect(storeStagger(3)).toEqual({ "--i": 3 });
    expect(storeStagger(7)).toEqual({ "--i": 7 });
    expect(storeStagger(40)).toEqual({ "--i": 7 });
    expect(storeStagger(-2)).toEqual({ "--i": 0 });
  });

  it("offsets scroll reveals by grid column", () => {
    expect(storeColumn(0)).toEqual({ "--col": 0 });
    expect(storeColumn(5)).toEqual({ "--col": 1 });
    expect(storeColumn(-1)).toEqual({ "--col": 0 });
  });

  it("animates the first cards on load and the rest on scroll, offset by column", () => {
    expect(STORE_LOAD_ITEMS).toBe(8);
    expect(storeReveal(0)).toEqual({ className: "store-in", style: { "--i": 0 } });
    expect(storeReveal(7).className).toBe("store-in");
    expect(storeReveal(8)).toEqual({ className: "store-scroll-in", style: { "--col": 0 } });
    expect(storeReveal(9).style).toEqual({ "--col": 1 });
    expect(storeReveal(11).style).toEqual({ "--col": 3 });
    expect(storeReveal(12).style).toEqual({ "--col": 0 });
  });
});
