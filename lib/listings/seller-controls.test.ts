// @vitest-environment node
import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { controlsFor } from "./seller-control-rules";
import { sellerControlCore } from "./seller-controls";
import { createFakeClient, createFakeState, type Row } from "./testing/fake-supabase";

const SELLER = "11111111-1111-4111-8111-111111111111";
const OTHER = "55555555-5555-4555-8555-555555555555";
const LISTING = "aaaaaaaa-0000-4000-8000-000000000001";
const NOW = new Date("2027-01-02T10:00:00Z");
const DAY = 86_400_000;

function setup(listing: Partial<Row> = {}, userId: string | null = SELLER) {
  const state = createFakeState({
    listings: [
      {
        id: LISTING,
        seller_id: SELLER,
        status: "active",
        price_pkr: 120_000,
        expires_at: new Date(NOW.getTime() + 10 * DAY).toISOString(),
        ...listing,
      },
    ],
    listing_images: [{ id: "img-1", listing_id: LISTING, storage_path: `${SELLER}/${LISTING}/1.webp` }],
    app_settings: [{ key: "listing_expiry_days", value: 30 }],
    audit_log: [],
  });
  state.files.set(`listing-images/${SELLER}/${LISTING}/1.webp`, 10);
  const deps = {
    user: createFakeClient(state, "user", userId),
    admin: createFakeClient(state, "admin", null),
    now: NOW,
  };
  return { state, deps, row: () => state.tables.listings![0]! };
}

describe("controlsFor", () => {
  it("offers the right buttons per status", () => {
    expect(controlsFor("active")).toEqual(["price", "sold", "renew", "delete"]);
    expect(controlsFor("expired")).toEqual(["renew", "delete"]);
    expect(controlsFor("sold")).toEqual(["delete"]);
    expect(controlsFor("pending_review")).toEqual(["delete"]);
    expect(controlsFor("on_hold")).toEqual([]);
    expect(controlsFor("removed")).toEqual([]);
  });
});

describe("sellerControlCore", () => {
  it("changes only the price of an active listing and audits it", async () => {
    const { state, deps, row } = setup();
    const res = await sellerControlCore(deps, { action: "price", listingId: LISTING, pricePkr: 110_000 });
    expect(res).toMatchObject({ ok: true, data: { pricePkr: 110_000, status: "active" } });
    expect(row().price_pkr).toBe(110_000);
    expect(state.tables.audit_log![0]).toMatchObject({ actor_id: SELLER, action: "listing.seller_price" });
  });

  it("rejects prices out of range", async () => {
    const { deps, row } = setup();
    const res = await sellerControlCore(deps, { action: "price", listingId: LISTING, pricePkr: 500 });
    expect(res).toEqual({ ok: false, error: "invalid" });
    expect(row().price_pkr).toBe(120_000);
  });

  it("marks an active listing sold", async () => {
    const { deps, row } = setup();
    const res = await sellerControlCore(deps, { action: "sold", listingId: LISTING });
    expect(res.ok).toBe(true);
    expect(row()).toMatchObject({ status: "sold", sold_at: NOW.toISOString() });
  });

  it("never touches someone else's listing", async () => {
    const { state, deps, row } = setup({ seller_id: OTHER });
    for (const input of [
      { action: "sold", listingId: LISTING },
      { action: "price", listingId: LISTING, pricePkr: 1_000 },
      { action: "delete", listingId: LISTING },
    ]) {
      expect(await sellerControlCore(deps, input)).toEqual({ ok: false, error: "not_found" });
    }
    expect(row()).toMatchObject({ status: "active", price_pkr: 120_000 });
    expect(state.tables.audit_log!).toHaveLength(0);
  });

  it("needs a signed-in user", async () => {
    const { deps } = setup({}, null);
    expect(await sellerControlCore(deps, { action: "sold", listingId: LISTING })).toEqual({
      ok: false,
      error: "not_signed_in",
    });
  });

  it("renews an expired listing for the configured days", async () => {
    const { deps, row } = setup({ status: "expired", expires_at: new Date(NOW.getTime() - DAY).toISOString() });
    const res = await sellerControlCore(deps, { action: "renew", listingId: LISTING });
    expect(res.ok).toBe(true);
    expect(row().status).toBe("active");
    expect(row().expires_at).toBe(new Date(NOW.getTime() + 30 * DAY).toISOString());
  });

  it("allows one renew a day on an active listing", async () => {
    const { deps } = setup({ expires_at: new Date(NOW.getTime() + 29.5 * DAY).toISOString() });
    expect(await sellerControlCore(deps, { action: "renew", listingId: LISTING })).toEqual({
      ok: false,
      error: "too_soon",
    });
  });

  it("does not let a sold listing go back to active or change price", async () => {
    const { deps, row } = setup({ status: "sold" });
    expect(await sellerControlCore(deps, { action: "renew", listingId: LISTING })).toEqual({
      ok: false,
      error: "not_allowed",
    });
    expect(
      await sellerControlCore(deps, { action: "price", listingId: LISTING, pricePkr: 90_000 }),
    ).toEqual({ ok: false, error: "not_allowed" });
    expect(row().status).toBe("sold");
  });

  it("deletes the seller's listing with its photos", async () => {
    const { state, deps } = setup();
    const res = await sellerControlCore(deps, { action: "delete", listingId: LISTING });
    expect(res.ok).toBe(true);
    expect(state.tables.listings!).toHaveLength(0);
    expect(state.tables.listing_images!).toHaveLength(0);
    expect(state.files.size).toBe(0);
    expect(state.tables.audit_log![0]).toMatchObject({ action: "listing.seller_delete" });
  });

  it("rejects a listing in review being sold or renewed", async () => {
    const { deps } = setup({ status: "pending_review" });
    expect(await sellerControlCore(deps, { action: "sold", listingId: LISTING })).toEqual({
      ok: false,
      error: "not_allowed",
    });
  });
});
