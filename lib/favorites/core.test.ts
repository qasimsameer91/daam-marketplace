// @vitest-environment node
import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { createFakeClient, createFakeState } from "@/lib/listings/testing/fake-supabase";
import { savedIdsCore, setSavedCore } from "./core";

const USER = "11111111-1111-4111-8111-111111111111";
const OTHER = "55555555-5555-4555-8555-555555555555";
const L1 = "aaaaaaaa-0000-4000-8000-000000000001";
const L2 = "aaaaaaaa-0000-4000-8000-000000000002";

describe("favorites core", () => {
  it("returns signed out without a session", async () => {
    const state = createFakeState({ favorites: [] });
    expect(await savedIdsCore(createFakeClient(state, "user", null))).toEqual({ signedIn: false });
    expect(await setSavedCore(createFakeClient(state, "user", null), { listingId: L1, saved: true })).toEqual({
      ok: false,
      error: "not_signed_in",
    });
  });

  it("saves, lists and unsaves only the member's own rows", async () => {
    const state = createFakeState({ favorites: [{ user_id: OTHER, listing_id: L2 }] });
    const client = createFakeClient(state, "user", USER);
    expect(await setSavedCore(client, { listingId: L1, saved: true })).toEqual({ ok: true, saved: true });
    expect(await savedIdsCore(client)).toEqual({ signedIn: true, ids: [L1] });
    expect(await setSavedCore(client, { listingId: L1, saved: false })).toEqual({ ok: true, saved: false });
    expect(await savedIdsCore(client)).toEqual({ signedIn: true, ids: [] });
    expect(state.tables.favorites).toEqual([{ user_id: OTHER, listing_id: L2 }]);
  });

  it("rejects non-uuid ids (sample listings)", async () => {
    const state = createFakeState({ favorites: [] });
    const client = createFakeClient(state, "user", USER);
    expect(await setSavedCore(client, { listingId: "l-123", saved: true })).toEqual({
      ok: false,
      error: "invalid",
    });
  });
});
