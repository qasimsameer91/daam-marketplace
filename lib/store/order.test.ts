import { describe, expect, it, vi } from "vitest";
import { daamListings } from "@/lib/mock/marketplace";
import { DAAM_STORE_VARIANTS } from "@/lib/mock/daam-store-variants";
import { DAAM_LAPTOPS } from "@/lib/mock/daam-laptops";
import { DAAM_PC_PARTS } from "@/lib/mock/daam-pc-parts";
import { newOrderRef, priceOrder, type OrderLineInput } from "./order";

// The generated PC catalogue has no sold-out part today, so add one for the "unavailable" case.
vi.mock("@/lib/mock/daam-pc-parts", async (importOriginal) => {
  const mod = await importOriginal<typeof import("@/lib/mock/daam-pc-parts")>();
  return {
    ...mod,
    DAAM_PC_PARTS: [
      ...mod.DAAM_PC_PARTS,
      {
        slug: "test-sold-out-gpu",
        name: "Test Sold Out GPU",
        brand: "Test",
        category: "gpu",
        series: null,
        price: 99999,
        available: false,
        specs: [],
      },
    ],
  };
});

const phone = daamListings.find((l) => !l.unavailable && !l.comingSoon && l.pricePkr > 0)!;
const off = daamListings.find((l) => l.unavailable)!;
const laptop = DAAM_LAPTOPS.find((l) => l.available && l.price > 0)!;
const laptopOff = DAAM_LAPTOPS.find((l) => !l.available)!;
const part = DAAM_PC_PARTS.find((p) => p.available && p.price > 0)!;
const partOff = DAAM_PC_PARTS.find((p) => !p.available)!;

/** A browser that also sends a price: it must be ignored. */
const withFakePrice = (id: string, qty: number) =>
  ({ id, qty, price: 1, unitPkr: 1 }) as unknown as OrderLineInput;

describe("priceOrder: phones", () => {
  it("prices from the catalogue, never from the browser", () => {
    const r = priceOrder([withFakePrice(phone.id, 2)]);
    expect(r).toEqual({
      ok: true,
      totalPkr: phone.pricePkr * 2,
      lines: [
        expect.objectContaining({
          kind: "phone",
          itemId: phone.id,
          unitPkr: phone.pricePkr,
          qty: 2,
        }),
      ],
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

describe("priceOrder: laptops", () => {
  it("prices laptop-<slug> from DAAM_LAPTOPS, ignoring any browser price", () => {
    const r = priceOrder([withFakePrice(`laptop-${laptop.slug}`, 3)]);
    expect(r).toEqual({
      ok: true,
      totalPkr: laptop.price * 3,
      lines: [
        {
          kind: "laptop",
          itemId: `laptop-${laptop.slug}`,
          name: laptop.name,
          variant: null,
          color: null,
          qty: 3,
          unitPkr: laptop.price,
        },
      ],
    });
    if (r.ok) expect(Number.isInteger(r.totalPkr)).toBe(true);
  });
  it("refuses unknown and sold-out laptops, bad quantities and variants", () => {
    expect(priceOrder([{ id: "laptop-no-such-laptop", qty: 1 }])).toEqual({
      ok: false,
      reason: "unknown",
    });
    expect(priceOrder([{ id: "laptop-", qty: 1 }])).toEqual({ ok: false, reason: "unknown" });
    expect(priceOrder([{ id: `laptop-${laptopOff.slug}`, qty: 1 }])).toEqual({
      ok: false,
      reason: "unavailable",
    });
    expect(priceOrder([{ id: `laptop-${laptop.slug}`, qty: 0 }])).toEqual({
      ok: false,
      reason: "qty",
    });
    expect(priceOrder([{ id: `laptop-${laptop.slug}`, qty: 6 }])).toEqual({
      ok: false,
      reason: "qty",
    });
    expect(priceOrder([{ id: `laptop-${laptop.slug}|v:16GB`, qty: 1 }])).toEqual({
      ok: false,
      reason: "variant",
    });
  });
});

describe("priceOrder: PC parts", () => {
  it("prices pc-<slug> from DAAM_PC_PARTS, ignoring any browser price", () => {
    const r = priceOrder([withFakePrice(`pc-${part.slug}`, 1)]);
    expect(r).toEqual({
      ok: true,
      totalPkr: part.price,
      lines: [
        {
          kind: "pc",
          itemId: `pc-${part.slug}`,
          name: part.name,
          variant: null,
          color: null,
          qty: 1,
          unitPkr: part.price,
        },
      ],
    });
  });
  it("refuses unknown and sold-out parts and bad quantities", () => {
    expect(priceOrder([{ id: "pc-no-such-part", qty: 1 }])).toEqual({
      ok: false,
      reason: "unknown",
    });
    expect(partOff.slug).toBe("test-sold-out-gpu");
    expect(priceOrder([{ id: `pc-${partOff.slug}`, qty: 1 }])).toEqual({
      ok: false,
      reason: "unavailable",
    });
    expect(priceOrder([{ id: `pc-${part.slug}`, qty: 1.5 }])).toEqual({
      ok: false,
      reason: "qty",
    });
  });
  it("does not mix up sections: a slug only matches under its own prefix", () => {
    expect(priceOrder([{ id: `laptop-${part.slug}`, qty: 1 }])).toEqual({
      ok: false,
      reason: "unknown",
    });
    expect(priceOrder([{ id: `pc-${laptop.slug}`, qty: 1 }])).toEqual({
      ok: false,
      reason: "unknown",
    });
    expect(priceOrder([{ id: part.slug, qty: 1 }])).toEqual({ ok: false, reason: "unknown" });
  });
});

describe("priceOrder: mixed cart", () => {
  it("adds phones, laptops and PC parts into one integer PKR total", () => {
    const r = priceOrder([
      { id: phone.id, qty: 1 },
      { id: `laptop-${laptop.slug}`, qty: 2 },
      { id: `pc-${part.slug}`, qty: 1 },
    ]);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.lines.map((l) => l.kind)).toEqual(["phone", "laptop", "pc"]);
    expect(r.totalPkr).toBe(phone.pricePkr + laptop.price * 2 + part.price);
    expect(Number.isInteger(r.totalPkr)).toBe(true);
  });
  it("refuses the whole cart when any line is unknown or sold out", () => {
    expect(
      priceOrder([
        { id: phone.id, qty: 1 },
        { id: `pc-${partOff.slug}`, qty: 1 },
      ]),
    ).toEqual({ ok: false, reason: "unavailable" });
    expect(
      priceOrder([
        { id: `laptop-${laptop.slug}`, qty: 1 },
        { id: "pc-ghost", qty: 1 },
      ]),
    ).toEqual({ ok: false, reason: "unknown" });
  });
});

describe("newOrderRef", () => {
  it("is short, dated and bank-safe", () => {
    expect(newOrderRef(new Date("2026-12-29T10:00:00Z"))).toMatch(/^DAAM-261229-[0-9A-F]{6}$/);
  });
});
