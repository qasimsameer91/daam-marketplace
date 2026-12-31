// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { decryptImei, fromByteaHex, hashImei, loadImeiKeys } from "@/lib/security/imei";
import { createListingCore } from "./create-listing";
import { deriveShortId, listingPhotoPath } from "./listing-identity";
import {
  createFakeClient,
  createFakeState,
  type FakeState,
  type Row,
} from "./testing/fake-supabase";

const SELLER = "11111111-1111-4111-8111-111111111111";
const OTHER_SELLER = "55555555-5555-4555-8555-555555555555";
const KEY = "22222222-2222-4222-8222-222222222222";
const PHOTO_IDS = [
  "aaaaaaaa-0000-4000-8000-000000000001",
  "aaaaaaaa-0000-4000-8000-000000000002",
  "aaaaaaaa-0000-4000-8000-000000000003",
];
const IMEI = "490154203237518";
const IMEI_2 = "356938035643809";
const NOW = new Date("2026-12-26T10:00:00Z");
const keys = loadImeiKeys({
  IMEI_ENC_KEY: Buffer.alloc(32, 3).toString("base64"),
  IMEI_HASH_PEPPER: "pepper-for-tests-only",
})!;

const values = {
  brandSlug: "apple",
  modelSlug: "iphone-13",
  customBrand: "",
  customModel: "",
  storageGb: 128,
  ramGb: null,
  colorName: "Midnight",
  ptaStatus: "pta_approved",
  networkLock: "factory_unlocked",
  ptaRegType: "official_import",
  imei1: IMEI,
  imei2: "",
  condition: "like_new",
  batteryHealth: 88,
  screen: "flawless",
  body: "minor_marks",
  repairs: ["none"],
  functionalIssues: ["none"],
  boxStatus: "box_matching_imei",
  accessories: ["cable"],
  warrantyType: "none",
  warrantyMonths: null,
  purchaseMonth: "2025-01",
  pricePkr: 150000,
  isNegotiable: true,
  citySlug: "lahore",
  areaSlug: "dha",
  description: "Lightly used, always in a case.",
  contactChat: true,
  contactWhatsapp: true,
  contactCall: false,
};

function seed(): Record<string, Row[]> {
  return {
    brands: [
      { id: 1, slug: "apple", is_active: true },
      { id: 17, slug: "other", is_active: true },
    ],
    models: [
      {
        id: 10,
        brand_id: 1,
        slug: "iphone-13",
        name: "iPhone 13",
        supports_battery_health: true,
        is_active: true,
      },
    ],
    model_variants: [{ id: 100, model_id: 10, ram_gb: null, storage_gb: 128, is_active: true }],
    model_colors: [{ id: 5, model_id: 10, name: "Midnight" }],
    cities: [{ id: 1, slug: "lahore" }],
    areas: [{ id: 7, city_id: 1, slug: "dha" }],
    profiles: [
      {
        id: SELLER,
        account_type: "individual",
        is_suspended: false,
        phone_e164: "+920000000000",
        phone_verified_at: "2026-12-30T00:00:00Z",
      },
    ],
    shops: [],
    app_settings: [
      { key: "allow_cpid_listings", value: true },
      { key: "max_free_listings_individual", value: 3 },
      { key: "premoderation_enabled", value: true },
      { key: "listing_expiry_days", value: 30 },
    ],
    listings: [],
    listing_images: [],
    listing_private: [],
    stolen_device_reports: [],
  };
}

let state: FakeState;

function uploadPhotos(ids = PHOTO_IDS, seller = SELLER, key = KEY) {
  for (const id of ids) state.files.set(`listing-images/${listingPhotoPath(seller, key, id)}`, 100);
}

function request(overrides: Record<string, unknown> = {}, photoIds = PHOTO_IDS) {
  return {
    submissionKey: KEY,
    values: { ...values, ...overrides },
    photos: photoIds.map((id) => ({ id, width: 1200, height: 1600 })),
  };
}

function run(input: unknown = request(), userId: string | null = SELLER) {
  return createListingCore(
    {
      user: createFakeClient(state, "user", userId),
      admin: createFakeClient(state, "admin", null),
      imeiKeys: keys,
      now: NOW,
    },
    input,
  );
}

beforeEach(() => {
  state = createFakeState(seed());
  uploadPhotos();
});

describe("createListingCore: success", () => {
  it("saves the listing, photos and encrypted IMEI and sends it for review", async () => {
    const result = await run();
    expect(result).toEqual({
      ok: true,
      data: {
        shortId: deriveShortId(SELLER, KEY),
        slug: "iphone-13-128gb-pta-approved",
        title: "iPhone 13 128GB · PTA Approved · Like New",
        status: "pending_review",
      },
    });

    const [listing] = state.tables.listings!;
    expect(listing).toMatchObject({
      seller_id: SELLER,
      shop_id: null,
      status: "pending_review",
      brand_id: 1,
      model_id: 10,
      variant_id: 100,
      color_id: 5,
      city_id: 1,
      area_id: 7,
      price_pkr: 150000,
      imei_last4: "7518",
      purchase_month: "2025-01-01",
      warranty_months_left: null,
      cover_image_path: listingPhotoPath(SELLER, KEY, PHOTO_IDS[0]!),
      image_count: 3,
      hold_reasons: [],
    });
    expect(listing!.completion_score).toBeGreaterThan(0);
    // No full IMEI anywhere in the public row.
    expect(JSON.stringify(listing)).not.toContain(IMEI);

    expect(state.tables.listing_images).toEqual(
      PHOTO_IDS.map((id, i) =>
        expect.objectContaining({
          listing_id: listing!.id,
          storage_path: listingPhotoPath(SELLER, KEY, id),
          sort_order: i,
          width: 1200,
          height: 1600,
        }),
      ),
    );

    const [secret] = state.tables.listing_private!;
    expect(secret!.imei1_hash).toBe(hashImei(IMEI, keys));
    expect(decryptImei(fromByteaHex(secret!.imei1_enc as string), keys)).toBe(IMEI);
    expect(JSON.stringify(secret)).not.toContain(IMEI);
    expect(secret!.imei2_enc).toBeNull();
    // Return value is what the UI needs, nothing private.
    expect(JSON.stringify(result)).not.toMatch(/7518|imei/i);
  });

  it("does seller writes with the session client and private / server-owned ones with the service role", async () => {
    await run();
    expect(state.log).toContain("user:insert:listings");
    expect(state.log).toContain("user:insert:listing_images");
    expect(state.log).toContain("user:update:listings"); // draft → pending_review
    expect(state.log).toContain("admin:insert:listing_private");
    expect(state.log).not.toContain("user:insert:listing_private");
    expect(state.log).not.toContain("admin:insert:listings");
    // Inserted as draft first: images are only allowed on draft listings.
    expect(state.log.indexOf("user:insert:listing_images")).toBeLessThan(
      state.log.indexOf("user:update:listings"),
    );
  });

  it("stores a second IMEI encrypted too", async () => {
    await run(request({ imei2: IMEI_2 }));
    const [secret] = state.tables.listing_private!;
    expect(secret!.imei2_hash).toBe(hashImei(IMEI_2, keys));
    expect(decryptImei(fromByteaHex(secret!.imei2_enc as string), keys)).toBe(IMEI_2);
  });

  it("goes live straight away when premoderation is off", async () => {
    state.tables.app_settings!.find((r) => r.key === "premoderation_enabled")!.value = false;
    const result = await run();
    expect(result.ok && result.data.status).toBe("active");
    expect(state.tables.listings![0]).toMatchObject({
      status: "active",
      published_at: NOW.toISOString(),
      expires_at: new Date(NOW.getTime() + 30 * 86_400_000).toISOString(),
    });
  });

  it("lists an 'Other' brand phone with its custom names", async () => {
    const result = await run(
      request({
        brandSlug: "other",
        modelSlug: null,
        customBrand: "Nothing",
        customModel: "Phone 2",
        storageGb: null,
        ptaRegType: null,
        ptaStatus: "non_pta",
        condition: "grade_8",
        description: "Small scratch on the back, works perfectly.",
      }),
    );
    expect(result.ok).toBe(true);
    expect(state.tables.listings![0]).toMatchObject({
      brand_id: 17,
      model_id: null,
      variant_id: null,
      custom_brand: "Nothing",
      custom_model: "Phone 2",
      title: "Nothing Phone 2 · Non-PTA · 8/10",
      pta_reg_type: null,
    });
  });

  it("attaches a shop account's listing to its shop and skips the individual cap", async () => {
    state.tables.profiles![0]!.account_type = "shop";
    state.tables.shops!.push({ id: "shop-1", owner_id: SELLER });
    for (let i = 0; i < 5; i++) {
      state.tables.listings!.push({
        id: `l${i}`,
        seller_id: SELLER,
        short_id: `old${i}`,
        status: "active",
      });
    }
    const result = await run();
    expect(result.ok).toBe(true);
    expect(state.tables.listings!.at(-1)).toMatchObject({ shop_id: "shop-1" });
  });
});

describe("createListingCore: idempotency", () => {
  it("returns the same listing on retry without saving it twice", async () => {
    const first = await run();
    const second = await run();
    expect(second).toEqual(first);
    expect(state.tables.listings).toHaveLength(1);
    expect(state.tables.listing_images).toHaveLength(3);
    expect(state.tables.listing_private).toHaveLength(1);
    // Photos of a finished listing are never removed by a retry.
    expect(state.files.size).toBe(3);
  });

  it("replaces a half-finished draft from an earlier attempt", async () => {
    state.tables.listings!.push({
      id: "leftover",
      seller_id: SELLER,
      short_id: deriveShortId(SELLER, KEY),
      slug: "x",
      title: "x",
      status: "draft",
    });
    state.tables.listing_images!.push({ listing_id: "leftover", storage_path: "x" });
    const result = await run();
    expect(result.ok).toBe(true);
    expect(state.tables.listings).toHaveLength(1);
    expect(state.tables.listings![0]!.id).not.toBe("leftover");
    expect(state.tables.listing_images).toHaveLength(3);
  });
});

describe("createListingCore: members without a phone", () => {
  it("posts chat-only when an admin switched phone_required_to_post off", async () => {
    state.tables.profiles![0]!.phone_e164 = null;
    state.tables.profiles![0]!.phone_verified_at = null;
    state.tables.app_settings!.push({ key: "phone_required_to_post", value: false });
    const result = await run(request({ contactWhatsapp: true, contactCall: true }));
    expect(result.ok && result.data.status).toBe("pending_review");
    expect(state.tables.listings![0]).toMatchObject({
      contact_chat: true,
      contact_whatsapp: false,
      contact_call: false,
    });
  });
});

describe("createListingCore: refusals", () => {
  it("needs a signed-in user with a profile", async () => {
    expect(await run(request(), null)).toEqual({ ok: false, error: "not_signed_in" });
    state.tables.profiles = [];
    expect(await run()).toEqual({ ok: false, error: "no_profile" });
  });

  it("needs a confirmed phone while phone_required_to_post is on (or missing)", async () => {
    state.tables.profiles![0]!.phone_e164 = null;
    state.tables.profiles![0]!.phone_verified_at = null;
    expect(await run()).toEqual({ ok: false, error: "no_profile" });
    state.tables.app_settings!.push({ key: "phone_required_to_post", value: true });
    expect(await run()).toEqual({ ok: false, error: "no_profile" });
    expect(state.tables.listings).toHaveLength(0);
  });

  it("refuses suspended sellers", async () => {
    state.tables.profiles![0]!.is_suspended = true;
    expect(await run()).toEqual({ ok: false, error: "suspended" });
  });

  it("rejects a malformed request before touching the database", async () => {
    expect(await run({ submissionKey: "nope", values: {}, photos: [] })).toEqual({
      ok: false,
      error: "invalid",
    });
    expect(state.log).toEqual([]);
  });

  it("maps zod issues to wizard fields with Sell.errors codes", async () => {
    const result = await run(
      request({ networkLock: "jv", ptaStatus: "pta_approved", pricePkr: 50, imei1: "123" }),
    );
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error).toBe("invalid");
    expect(result.issues).toEqual(
      expect.arrayContaining([
        { field: "imei1", code: "imei_invalid" },
        { field: "pricePkr", code: "price_range" },
        { field: "networkLock", code: "jv_cannot_be_pta_approved" },
      ]),
    );
    expect(state.tables.listings).toHaveLength(0);
  });

  it("needs at least 3 photos (shared schema)", async () => {
    const result = await run(request({}, PHOTO_IDS.slice(0, 2)));
    expect(result).toMatchObject({ ok: false, error: "invalid" });
    if (!result.ok) expect(result.issues).toContainEqual({ field: "photos", code: "photos_min" });
  });

  it("refuses unknown catalogue entries", async () => {
    expect(await run(request({ modelSlug: "iphone-99" }))).toEqual({
      ok: false,
      error: "catalog_mismatch",
    });
    expect(await run(request({ citySlug: "atlantis" }))).toEqual({
      ok: false,
      error: "catalog_mismatch",
    });
    expect(await run(request({ storageGb: 1024 }))).toEqual({
      ok: false,
      error: "catalog_mismatch",
    });
  });

  it("refuses CPID listings when the setting is off", async () => {
    state.tables.app_settings!.find((r) => r.key === "allow_cpid_listings")!.value = false;
    expect(
      await run(request({ ptaStatus: "cpid_patched", ptaRegType: null, networkLock: "unknown" })),
    ).toEqual({ ok: false, error: "cpid_not_allowed" });
  });

  it("enforces the individual live-listing cap", async () => {
    for (let i = 0; i < 3; i++) {
      state.tables.listings!.push({
        id: `l${i}`,
        seller_id: SELLER,
        short_id: `old${i}`,
        status: i === 0 ? "pending_review" : "active",
      });
    }
    state.tables.listings!.push({ id: "s", seller_id: SELLER, short_id: "sold", status: "sold" });
    expect(await run()).toEqual({ ok: false, error: "listing_limit", limit: 3 });
  });

  it("refuses when a photo was never uploaded", async () => {
    state.files.clear();
    uploadPhotos(PHOTO_IDS.slice(0, 2));
    expect(await run()).toEqual({ ok: false, error: "photo_missing" });
    expect(state.tables.listings).toHaveLength(0);
  });
});

describe("createListingCore: IMEI risk", () => {
  function existing(seller: string, status: string) {
    state.tables.listings!.push({ id: "prev", seller_id: seller, short_id: "prev0001", status });
    state.tables.listing_private!.push({
      listing_id: "prev",
      imei1_hash: hashImei(IMEI, keys),
      imei2_hash: null,
    });
  }

  it("refuses the seller's own second live listing of the same phone", async () => {
    existing(SELLER, "active");
    expect(await run()).toEqual({ ok: false, error: "already_listed" });
  });

  it("puts a duplicate of someone else's live listing on hold", async () => {
    existing(OTHER_SELLER, "active");
    const result = await run();
    expect(result.ok && result.data.status).toBe("on_hold");
    expect(state.tables.listings!.at(-1)).toMatchObject({
      status: "on_hold",
      hold_reasons: ["duplicate_imei"],
    });
  });

  it("ignores old (sold) listings with the same IMEI", async () => {
    existing(OTHER_SELLER, "sold");
    const result = await run();
    expect(result.ok && result.data.status).toBe("pending_review");
  });

  it("holds a phone on the stolen register", async () => {
    state.tables.stolen_device_reports!.push({
      id: "r1",
      imei_hash: hashImei(IMEI, keys),
      status: "pending",
    });
    const result = await run();
    expect(result.ok && result.data.status).toBe("on_hold");
    expect(state.tables.listings![0]!.hold_reasons).toEqual(["stolen_imei"]);
  });
});

describe("createListingCore: cleanup", () => {
  it("deletes the draft and the uploaded photos when a later step fails", async () => {
    state.failures.push({ client: "admin", op: "insert", table: "listing_private" });
    const result = await run();
    expect(result).toEqual({ ok: false, error: "save_failed" });
    expect(state.tables.listings).toHaveLength(0);
    expect(state.tables.listing_images).toHaveLength(0);
    expect(state.files.size).toBe(0);
  });

  it("cleans up when the final status change fails", async () => {
    state.failures.push({ client: "user", op: "update", table: "listings" });
    expect(await run()).toEqual({ ok: false, error: "save_failed" });
    expect(state.tables.listings).toHaveLength(0);
    expect(state.files.size).toBe(0);
  });

  it("removes the uploaded photos when the listing insert itself fails, and a retry then works", async () => {
    state.failures.push({ client: "user", op: "insert", table: "listings", nth: 1 });
    expect(await run()).toEqual({ ok: false, error: "save_failed" });
    expect(state.files.size).toBe(0);
    uploadPhotos(); // the wizard re-uploads on retry
    const retry = await run();
    expect(retry.ok).toBe(true);
    expect(state.tables.listings).toHaveLength(1);
  });

  it("fails closed when settings or the duplicate check can't be read", async () => {
    state.failures.push({ client: "admin", op: "select", table: "listing_private" });
    expect(await run()).toEqual({ ok: false, error: "save_failed" });
    expect(state.tables.listings).toHaveLength(0);
  });
});
