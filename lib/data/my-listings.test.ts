// @vitest-environment node
import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { createFakeClient, createFakeState } from "@/lib/listings/testing/fake-supabase";
import { listingImageUrl, readMyListings, tabForStatus } from "./my-listings";

const SELLER = "11111111-1111-4111-8111-111111111111";

describe("tabForStatus", () => {
  it("keeps hold reasons private: on_hold shows as in review", () => {
    expect(tabForStatus("pending_review")).toBe("pending");
    expect(tabForStatus("on_hold")).toBe("pending");
    expect(tabForStatus("draft")).toBe("drafts");
    expect(tabForStatus("removed")).toBe("rejected");
    expect(tabForStatus("active")).toBe("active");
  });
});

it("listingImageUrl builds a public storage URL", () => {
  expect(listingImageUrl("u/k/p 1.webp", "https://x.supabase.co/")).toBe(
    "https://x.supabase.co/storage/v1/object/public/listing-images/u/k/p%201.webp",
  );
  expect(listingImageUrl(null, "https://x.supabase.co")).toBeNull();
  expect(listingImageUrl("a", undefined)).toBeNull();
});

describe("readMyListings", () => {
  it("returns signed_out without a session", async () => {
    const state = createFakeState({ listings: [] });
    expect(await readMyListings(createFakeClient(state, "user", null))).toEqual({
      kind: "signed_out",
    });
  });

  it("reads only the seller's own rows", async () => {
    const state = createFakeState({
      listings: [
        {
          id: "a",
          seller_id: SELLER,
          short_id: "aaaa0001",
          slug: "s",
          title: "Mine",
          status: "on_hold",
          price_pkr: 1000,
          cover_image_path: null,
          image_count: 3,
          created_at: "2026-12-26T00:00:00Z",
          expires_at: null,
        },
        { id: "b", seller_id: "someone-else", short_id: "b", status: "active" },
      ],
    });
    const result = await readMyListings(createFakeClient(state, "user", SELLER));
    expect(result.kind).toBe("ok");
    if (result.kind !== "ok") return;
    expect(result.listings).toHaveLength(1);
    expect(result.listings[0]).toMatchObject({ id: "a", title: "Mine", tab: "pending" });
  });

  it("returns error when the query fails", async () => {
    const state = createFakeState({ listings: [] });
    state.failures.push({ op: "select", table: "listings" });
    expect(await readMyListings(createFakeClient(state, "user", SELLER))).toEqual({
      kind: "error",
    });
  });
});
