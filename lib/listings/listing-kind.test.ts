import { describe, expect, it } from "vitest";
import { isListingKind, kindFromSellParams } from "./listing-kind";

describe("listing kind", () => {
  it("knows the two kinds", () => {
    expect(isListingKind("phone")).toBe(true);
    expect(isListingKind("pc_part")).toBe(true);
    expect(isListingKind("accessory")).toBe(false);
    expect(isListingKind(undefined)).toBe(false);
  });

  it("reads the kind from /sell links", () => {
    const q = (s: string) => new URLSearchParams(s);
    expect(kindFromSellParams(q("kind=pc_part"))).toBe("pc_part");
    expect(kindFromSellParams(q("kind=phone"))).toBe("phone");
    expect(kindFromSellParams(q("model=iphone-15&storage=128"))).toBe("phone");
    expect(kindFromSellParams(q("kind=pc_part&model=iphone-15"))).toBe("pc_part");
    expect(kindFromSellParams(q("kind=earbuds"))).toBeNull();
    expect(kindFromSellParams(q(""))).toBeNull();
    expect(kindFromSellParams(null)).toBeNull();
  });
});
