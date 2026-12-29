import { describe, expect, it } from "vitest";
import { daamListings } from "@/lib/mock/marketplace";
import { DAAM_STORE_VARIANTS } from "@/lib/mock/daam-store-variants";
import { newOrderRef, priceOrder } from "./order";

const phone = daamListings.find((l) => !l.unavailable && !l.comingSoon && l.pricePkr > 0)!;
const off = daamListings.find((l) => l.unavailable)!;

describe("priceOrder", () => {
  it("prices from the catalogue, never from the browser", () => {
    const r = priceOrder([{ id: phone.id, qty: 2 }]);
    expect(r).toEqual({
      ok: true,
      totalPkr: phone.pricePkr * 2,
      lines: [expect.objectContaining({ unitPkr: phone.pricePkr, qty: 2 })],
    });
  });
  it("refuses unknown, unavailable, bad quantities and unpriced variants", () => {
    expect(priceOrder([])).toEqual({ ok: false, reason: "empty" });
    expect(priceOrder([{ id: "nope", qty: 1 }])).toEqual({ ok: false, reason: "unknown" });
    expect(priceOrder([{ id: off.id, qty: 1 }])).toEqual({ ok: false, reason: "unavailable" });
    expect(priceOrder([{ id: phone.id, qty: 9 }])).toEqual({ ok: false, reason: "qty" });
    const withVariants = daamListings.find(
      (l) =>
        !l.unavailable &&
        !l.comingSoon &&
        l.pricePkr > 0 &&
        DAAM_STORE_VARIANTS[l.modelName]?.priced,
    )!;
    const priced = DAAM_STORE_VARIANTS[withVariants.modelName]!.priced!;
    expect(priceOrder([{ id: `${withVariants.id}|v:${priced}`, qty: 1 }]).ok).toBe(true);
    expect(priceOrder([{ id: `${withVariants.id}|v:99-9999`, qty: 1 }])).toEqual({
      ok: false,
      reason: "variant",
    });
  });
});

describe("newOrderRef", () => {
  it("is short, dated and bank-safe", () => {
    expect(newOrderRef(new Date("2026-12-29T10:00:00Z"))).toMatch(/^DAAM-261229-[0-9A-F]{6}$/);
  });
});
