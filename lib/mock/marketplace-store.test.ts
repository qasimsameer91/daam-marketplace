import { describe, expect, it } from "vitest";
import { daamListings, moreFromStore } from "./marketplace";

describe("moreFromStore", () => {
  const iphone = daamListings.find((l) => l.brand === "apple" && !l.unavailable && l.imageUrl)!;
  const more = moreFromStore(iphone);
  it("shows mostly the same brand with up to two other brands", () => {
    const other = more.filter((l) => l.brand !== iphone.brand);
    expect(more.length).toBeGreaterThan(2);
    expect(other.length).toBeLessThanOrEqual(2);
    expect(other.length).toBeGreaterThan(0);
  });
  it("never includes the phone itself, sold-out phones or marketplace listings", () => {
    for (const l of more) {
      expect(l.id).not.toBe(iphone.id);
      expect(l.unavailable).toBeFalsy();
      expect(l.id.startsWith("daam-")).toBe(true);
    }
  });
});
