import { describe, expect, it } from "vitest";
import { EMPTY_CHECKOUT, normalizePkMobile, storeOfferState, validateCheckout } from "./checkout";

const good = {
  fullName: "Ali Raza",
  phone: "0300 1234567",
  email: "ali@example.com",
  city: "Lahore",
  address: "House 12, Street 4, Model Town",
  notes: "",
};

describe("normalizePkMobile", () => {
  it("accepts the usual Pakistani mobile formats", () => {
    expect(normalizePkMobile("03001234567")).toBe("+923001234567");
    expect(normalizePkMobile("+92 300 1234567")).toBe("+923001234567");
    expect(normalizePkMobile("92-300-1234567")).toBe("+923001234567");
  });
  it("rejects landlines and short numbers", () => {
    expect(normalizePkMobile("042123456")).toBeNull();
    expect(normalizePkMobile("0300123")).toBeNull();
  });
});

describe("validateCheckout", () => {
  it("passes complete details", () => {
    expect(validateCheckout(good)).toEqual({});
  });
  it("flags every empty required field", () => {
    expect(validateCheckout(EMPTY_CHECKOUT)).toEqual({
      fullName: "required",
      phone: "required",
      email: "required",
      city: "required",
      address: "required",
    });
  });
  it("flags a bad phone, email and a too-short address", () => {
    expect(validateCheckout({ ...good, phone: "12345", email: "ali@", address: "Lahore" })).toEqual(
      { phone: "invalid", email: "invalid", address: "invalid" },
    );
  });
});

describe("storeOfferState", () => {
  it("claims no offer while card payment is not connected", () => {
    expect(storeOfferState(true, false)).toBe("not_orderable");
    expect(storeOfferState(false, false)).toBe("not_orderable");
  });

  it("is in stock or out of stock once payment is open", () => {
    expect(storeOfferState(true, true)).toBe("in_stock");
    expect(storeOfferState(false, true)).toBe("out_of_stock");
  });

  it("defaults to the configured gateway (unset here, so no offer)", () => {
    expect(process.env.NEXT_PUBLIC_CARD_GATEWAY ?? "").toBe("");
    expect(storeOfferState(true)).toBe("not_orderable");
  });
});
