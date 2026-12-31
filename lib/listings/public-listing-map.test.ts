import { describe, expect, it } from "vitest";
import {
  mergeRealFirst,
  realBeforeSample,
  realVariantLabel,
  toRealListing,
  type PublicListingRow,
} from "./public-listing-map";

const row: PublicListingRow = {
  id: "11111111-1111-4111-8111-111111111111",
  short_id: "ab12cd34",
  slug: "iphone-15-pro-256gb-pta-approved",
  title: "iPhone 15 Pro 256GB · PTA Approved · Like New",
  description: "Box and cable.\nNo repairs.",
  price_pkr: 285000,
  is_negotiable: true,
  pta_status: "pta_approved",
  network_lock: "factory_unlocked",
  pta_reg_type: "individual_tax_paid",
  pta_check_source: "seller_declared",
  pta_checked_at: null,
  imei_last4: "4821",
  condition: "like_new",
  battery_health: 91,
  screen_condition: "flawless",
  body_condition: "minor_marks",
  box_status: "box_matching_imei",
  accessories: ["cable", "not-a-real-accessory"],
  warranty_type: "none",
  warranty_months_left: 3,
  repair_history: ["none"],
  functional_issues: ["none"],
  purchase_month: "2024-03-01",
  custom_brand: null,
  custom_model: null,
  contact_chat: true,
  image_count: 2,
  daam_band: null,
  daam_p25_pkr: null,
  daam_p75_pkr: null,
  view_count: 7,
  is_featured: false,
  published_at: "2026-12-31T08:00:00Z",
  created_at: "2026-12-31T07:00:00Z",
  seller_id: "22222222-2222-4222-8222-222222222222",
  shop_id: null,
  brands: { slug: "apple", name: "Apple" },
  models: { slug: "iphone-15-pro", name: "iPhone 15 Pro" },
  model_variants: { storage_gb: 256, ram_gb: null },
  model_colors: { name: "Natural Titanium" },
  cities: { slug: "sialkot", name_en: "Sialkot", name_ur: "سیالکوٹ" },
  areas: null,
  listing_images: [
    { storage_path: "u/k/2.webp", sort_order: 1 },
    { storage_path: "u/k/1.webp", sort_order: 0 },
  ],
};

const url = (path: string) => `https://cdn.test/${path}`;

describe("toRealListing", () => {
  it("maps a real row to the marketplace shape, never as a sample", () => {
    const l = toRealListing(row, "en", url);
    expect(l.isDemo).toBe(false);
    expect(l.href).toBe("/listing/iphone-15-pro-256gb-pta-approved-ab12cd34");
    expect(l.modelName).toBe("iPhone 15 Pro");
    expect(l.variantLabel).toBe("256GB");
    expect(l.city).toBe("Sialkot");
    expect(l.citySlug).toBe("sialkot");
    expect(l.imageUrl).toBe("https://cdn.test/u/k/1.webp");
    expect(l.gallery).toEqual(["https://cdn.test/u/k/1.webp", "https://cdn.test/u/k/2.webp"]);
    expect(l.detail.imageCount).toBe(2);
    expect(l.detail.accessories).toEqual(["cable"]);
    expect(l.detail.warranty).toEqual({ type: "none", monthsLeft: null });
    expect(l.daamBand).toBe("unknown");
    expect(l.sellerId).toBe(row.seller_id);
  });

  it("uses the Urdu place name in Urdu", () => {
    expect(toRealListing(row, "ur", url).city).toBe("سیالکوٹ");
  });

  it("is chat-only: WhatsApp and call stay off (no phone reveal flow)", () => {
    const l = toRealListing(row, "en", url);
    expect(l.detail.contact).toEqual({ chat: true, whatsapp: false, call: false });
  });

  it("only says 'checked' when a moderator checked PTA", () => {
    expect(toRealListing(row, "en", url).checked).toBe(false);
    expect(toRealListing({ ...row, pta_check_source: "daam_checked" }, "en", url).checked).toBe(
      true,
    );
  });

  it("never features a CPID listing", () => {
    const l = toRealListing({ ...row, is_featured: true, pta_status: "cpid_patched" }, "en", url);
    expect(l.isFeatured).toBe(false);
  });

  it("keeps unknown condition details as null instead of inventing them", () => {
    const l = toRealListing(
      { ...row, screen_condition: null, body_condition: null, box_status: null },
      "en",
      url,
    );
    expect(l.detail.screen).toBeNull();
    expect(l.detail.body).toBeNull();
    expect(l.detail.boxStatus).toBeNull();
  });

  it("names an 'Other' phone from the seller's brand + model", () => {
    const l = toRealListing(
      {
        ...row,
        brands: { slug: "other", name: "Other" },
        models: null,
        model_variants: null,
        custom_brand: "Nothing",
        custom_model: "Phone 2",
      },
      "en",
      url,
    );
    expect(l.modelName).toBe("Nothing Phone 2");
    expect(l.model).toBe("");
    expect(l.variantLabel).toBe("");
  });

  it("carries no phone number or full IMEI", () => {
    const json = JSON.stringify(toRealListing(row, "en", url));
    expect(json).not.toMatch(/\+?92\s?3\d{9}|03\d{9}/);
    expect(json).not.toMatch(/\d{15}/);
  });
});

describe("realVariantLabel", () => {
  it("formats RAM/storage", () => {
    expect(realVariantLabel({ storage_gb: 256, ram_gb: 8 })).toBe("8/256GB");
    expect(realVariantLabel({ storage_gb: 128, ram_gb: null })).toBe("128GB");
    expect(realVariantLabel(null)).toBe("");
  });
});

describe("real before sample", () => {
  const a = { id: "real-1", isDemo: false };
  const b = { id: "sample-1", isDemo: true };
  const c = { id: "real-2", isDemo: false };
  it("merges real listings first", () => {
    expect(mergeRealFirst([a], [b]).map((x) => x.id)).toEqual(["real-1", "sample-1"]);
    // A sample accidentally passed as "real" never jumps the queue.
    expect(mergeRealFirst([b], []).map((x) => x.id)).toEqual([]);
  });
  it("keeps the sort order inside each group", () => {
    expect(realBeforeSample([b, a, c]).map((x) => x.id)).toEqual(["real-1", "real-2", "sample-1"]);
  });
});
