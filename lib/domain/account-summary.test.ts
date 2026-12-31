import { describe, expect, it } from "vitest";
import { cityDisplayName, countListings } from "./account-summary";

describe("countListings", () => {
  it("counts each status into the seller's tabs", () => {
    expect(
      countListings(["active", "active", "pending_review", "on_hold", "draft", "sold", "removed"]),
    ).toEqual({ active: 2, pending: 2, drafts: 1, sold: 1, expired: 0, rejected: 1, total: 7 });
  });
  it("is all zero for a new member", () => {
    expect(countListings([]).total).toBe(0);
  });
});

describe("cityDisplayName", () => {
  const mandi = { slug: "mandi-bahauddin", nameEn: "Mandi Bahauddin", nameUr: "منڈی بہاؤالدین" };
  it("uses the database names, never a message key", () => {
    expect(cityDisplayName(mandi, "en")).toBe("Mandi Bahauddin");
    expect(cityDisplayName(mandi, "ur")).toBe("منڈی بہاؤالدین");
  });
  it("falls back to English, then a readable slug", () => {
    expect(cityDisplayName({ ...mandi, nameUr: "" }, "ur")).toBe("Mandi Bahauddin");
    expect(cityDisplayName({ slug: "rahim-yar-khan", nameEn: "", nameUr: "" }, "en")).toBe(
      "Rahim Yar Khan",
    );
    expect(cityDisplayName(null, "en")).toBe("");
  });
});
