// @vitest-environment node
import { describe, expect, it } from "vitest";
import {
  SHORT_ID_PATTERN,
  conditionLabel,
  deriveShortId,
  listingPhotoPath,
  listingSlug,
  listingTitle,
} from "./listing-identity";

const iphone = {
  modelName: "iPhone 15 Pro",
  storageGb: 256,
  ptaStatus: "pta_approved" as const,
  condition: "like_new" as const,
};

describe("listingTitle", () => {
  it("matches the DB trigger wording", () => {
    expect(listingTitle(iphone)).toBe("iPhone 15 Pro 256GB · PTA Approved · Like New");
    expect(listingTitle({ ...iphone, ptaStatus: "non_pta", condition: "grade_9" })).toBe(
      "iPhone 15 Pro 256GB · Non-PTA · 9/10",
    );
    expect(listingTitle({ ...iphone, ptaStatus: "cpid_patched", condition: "for_parts" })).toBe(
      "iPhone 15 Pro 256GB · CPID Patched · For Parts",
    );
    expect(listingTitle({ ...iphone, ptaStatus: "unknown", condition: "used" })).toBe(
      "iPhone 15 Pro 256GB · PTA Unknown · Used",
    );
  });
  it("uses the custom brand + model for 'Other' phones and caps the length", () => {
    const custom = {
      modelName: null,
      customBrand: "  Nothing ",
      customModel: "Phone  2",
      storageGb: null,
      ptaStatus: "non_pta" as const,
      condition: "grade_8" as const,
    };
    expect(listingTitle(custom)).toBe("Nothing Phone 2 · Non-PTA · 8/10");
    expect(listingTitle({ ...custom, customModel: "x".repeat(300) }).length).toBeLessThanOrEqual(
      140,
    );
  });
});

describe("conditionLabel", () => {
  it("title-cases enum words like initcap", () => {
    expect(conditionLabel("brand_new")).toBe("Brand New");
    expect(conditionLabel("open_box")).toBe("Open Box");
    expect(conditionLabel("grade_7")).toBe("7/10");
  });
});

describe("listingSlug", () => {
  it("is lowercase ASCII with single hyphens", () => {
    expect(listingSlug(iphone)).toBe("iphone-15-pro-256gb-pta-approved");
    expect(
      listingSlug({
        ...iphone,
        modelName: "Galaxy S24+ (Ultra)",
        storageGb: 512,
        ptaStatus: "non_pta",
      }),
    ).toBe("galaxy-s24-plus-ultra-512gb-non-pta");
  });
  it("never ends with a hyphen, stays short, and falls back to 'phone'", () => {
    const long = listingSlug({ ...iphone, modelName: "a ".repeat(100) });
    expect(long.length).toBeLessThanOrEqual(80);
    expect(long.endsWith("-")).toBe(false);
    expect(
      listingSlug({
        modelName: null,
        customBrand: "سام",
        customModel: "",
        storageGb: null,
        ptaStatus: "unknown",
        condition: "used",
      }),
    ).toBe("pta-unknown");
  });
});

describe("deriveShortId", () => {
  const seller = "11111111-1111-4111-8111-111111111111";
  const key = "22222222-2222-4222-8222-222222222222";
  it("is 8 chars of [0-9a-z] (no '-', so /listing/<slug>-<id> parses)", () => {
    expect(deriveShortId(seller, key)).toMatch(SHORT_ID_PATTERN);
  });
  it("is stable for retries and differs per seller and per submission", () => {
    expect(deriveShortId(seller, key)).toBe(deriveShortId(seller, key));
    expect(deriveShortId(seller, key)).not.toBe(
      deriveShortId(seller, "33333333-3333-4333-8333-333333333333"),
    );
    expect(deriveShortId(seller, key)).not.toBe(
      deriveShortId("44444444-4444-4444-8444-444444444444", key),
    );
  });
});

it("listingPhotoPath starts with the seller id (storage RLS)", () => {
  expect(listingPhotoPath("u", "k", "p")).toBe("u/k/p.webp");
});
