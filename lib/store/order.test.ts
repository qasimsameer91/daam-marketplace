import { describe, expect, it } from "vitest";
import { EMPTY_GIFT } from "./gift";
import { buildOrderDraft, orderSummaryOf, parseStoredOrder } from "./order";

const details = {
  fullName: "Ali Raza",
  phone: "0300 1234567",
  email: "ali@example.com",
  city: "Lahore",
  address: "House 12, Street 4, Model Town",
  notes: "",
};
const items = [
  { id: "leather-booklet", name: "Booklet case", price: 2500, image: null, href: "/x", qty: 2 },
];

describe("buildOrderDraft", () => {
  it("builds a plain order with no gift and no extra charge", () => {
    const r = buildOrderDraft(details, items, EMPTY_GIFT);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.data.gift).toBeNull();
    expect(r.data.details.phone).toBe("+923001234567");
    expect(r.data).toMatchObject({ subtotal: 5000, giftWrap: 0, total: 5000 });
  });

  it("carries the cleaned gift, still free", () => {
    const r = buildOrderDraft(details, items, {
      enabled: true,
      occasion: "birthday",
      message: "<script>x</script>  Happy birthday!",
      recipient: "Sara",
      hidePrices: false,
    });
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.data.gift).toEqual({
      occasion: "birthday",
      message: "<script>x</script> Happy birthday!",
      recipient: "Sara",
      hidePrices: false,
    });
    expect(r.data.total).toBe(5000);
  });

  it("refuses an empty cart or bad details", () => {
    expect(buildOrderDraft(details, [], EMPTY_GIFT).ok).toBe(false);
    expect(buildOrderDraft({ ...details, phone: "123" }, items, EMPTY_GIFT).ok).toBe(false);
  });
});

describe("order summary storage", () => {
  it("keeps no contact details and round-trips through JSON", () => {
    const r = buildOrderDraft(details, items, { ...EMPTY_GIFT, enabled: true, occasion: "eid" });
    if (!r.ok) throw new Error("expected ok");
    const summary = orderSummaryOf(r.data, new Date("2026-12-31T10:00:00Z"));
    const raw = JSON.stringify(summary);
    expect(raw).not.toContain("0300");
    expect(raw).not.toContain("+92");
    expect(raw).not.toContain("ali@example.com");
    expect(raw).not.toContain("Model Town");
    expect(parseStoredOrder(raw)).toEqual({ kind: "ok", order: summary });
  });

  it("treats missing, broken or tampered data safely", () => {
    expect(parseStoredOrder(null)).toEqual({ kind: "none" });
    expect(parseStoredOrder("{not json")).toEqual({ kind: "invalid" });
    expect(
      parseStoredOrder(JSON.stringify({ version: 1, lines: [], gift: { occasion: "x" } })),
    ).toEqual({ kind: "invalid" });
  });
});
