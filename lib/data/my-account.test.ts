// @vitest-environment node
import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import type { SupabaseClient } from "@supabase/supabase-js";
import {
  createFakeClient,
  createFakeState,
  type FakeState,
} from "@/lib/listings/testing/fake-supabase";
import type { Database } from "@/lib/supabase/database.types";
import {
  readMyAccount,
  readMyAccountOverview,
  readMyFavorites,
  readMyNotifications,
  safeNotificationLink,
} from "./my-account";

const ME = "11111111-1111-4111-8111-111111111111";
const OTHER = "22222222-2222-4222-8222-222222222222";

function client(
  state: FakeState,
  user: { id: string; email?: string; user_metadata?: object } | null,
) {
  const fake = createFakeClient(state, "user", user?.id ?? null);
  return {
    ...fake,
    from: fake.from.bind(fake),
    auth: {
      getUser: async () => ({ data: { user }, error: user ? null : { message: "no session" } }),
    },
  } as unknown as SupabaseClient<Database>;
}

const cities = [
  { id: 20, slug: "mandi-bahauddin", name_en: "Mandi Bahauddin", name_ur: "منڈی بہاؤالدین" },
];

describe("readMyAccount", () => {
  it("is signed_out without a session", async () => {
    expect(await readMyAccount(client(createFakeState(), null))).toEqual({ kind: "signed_out" });
  });

  it("returns the member's real profile with the city from the database", async () => {
    const state = createFakeState({
      cities,
      profiles: [
        {
          id: ME,
          display_name: "Qasim",
          username: "qasim",
          bio: null,
          locale: "ur",
          city_id: 20,
          phone_verified_at: null,
          phone_e164: "+923001234567",
        },
      ],
    });
    const result = await readMyAccount(client(state, { id: ME, email: "q@example.com" }));
    expect(result).toEqual({
      kind: "ok",
      data: {
        displayName: "Qasim",
        username: "qasim",
        bio: null,
        locale: "ur",
        email: "q@example.com",
        city: {
          id: 20,
          slug: "mandi-bahauddin",
          nameEn: "Mandi Bahauddin",
          nameUr: "منڈی بہاؤالدین",
        },
        phoneConfirmed: false,
        needsOnboarding: false,
      },
    });
    // The phone number itself is never read.
    expect(JSON.stringify(result)).not.toContain("+923");
  });

  it("falls back to the onboarding name and city when the profile is still empty", async () => {
    const state = createFakeState({
      cities,
      profiles: [
        { id: ME, display_name: "", username: null, city_id: null, phone_verified_at: null },
      ],
    });
    const result = await readMyAccount(
      client(state, { id: ME, user_metadata: { daam_name: "Qasim", daam_city_id: 20 } }),
    );
    expect(result.kind === "ok" && result.data.displayName).toBe("Qasim");
    expect(result.kind === "ok" && result.data.city?.slug).toBe("mandi-bahauddin");
  });

  it("reports an error when the profile can't be read", async () => {
    const state = createFakeState({ cities, profiles: [] });
    state.failures.push({ op: "select", table: "profiles" });
    expect(await readMyAccount(client(state, { id: ME }))).toEqual({ kind: "error" });
  });
});

describe("readMyAccountOverview", () => {
  it("counts only the member's own listings and favourites", async () => {
    const state = createFakeState({
      cities,
      profiles: [{ id: ME, display_name: "Qasim", city_id: 20, phone_verified_at: "2026-12-31" }],
      listings: [
        { id: "a", seller_id: ME, status: "active" },
        { id: "b", seller_id: ME, status: "pending_review" },
        { id: "c", seller_id: OTHER, status: "active" },
        { id: "d", seller_id: OTHER, status: "pending_review" },
      ],
      favorites: [
        { user_id: ME, listing_id: "c" },
        { user_id: OTHER, listing_id: "a" },
      ],
    });
    const result = await readMyAccountOverview(client(state, { id: ME }));
    expect(result.kind).toBe("ok");
    if (result.kind !== "ok") return;
    expect(result.data.listings.active).toBe(1);
    expect(result.data.listings.pending).toBe(1);
    expect(result.data.favorites).toBe(1);
    expect(result.data.phoneConfirmed).toBe(true);
  });

  it("is empty (not sample) for a new member", async () => {
    const state = createFakeState({
      cities,
      profiles: [{ id: ME, display_name: "", city_id: null }],
    });
    const result = await readMyAccountOverview(client(state, { id: ME }));
    expect(result.kind === "ok" && result.data.listings.total).toBe(0);
    expect(result.kind === "ok" && result.data.favorites).toBe(0);
    expect(result.kind === "ok" && result.data.needsOnboarding).toBe(true);
  });
});

describe("readMyFavorites", () => {
  it("lists the member's saved listings and marks gone ones", async () => {
    const state = createFakeState({
      favorites: [
        { user_id: ME, listing_id: "x", created_at: "2026-12-31" },
        { user_id: ME, listing_id: "gone", created_at: "2026-12-30" },
        { user_id: OTHER, listing_id: "x", created_at: "2026-12-31" },
      ],
      listings: [
        {
          id: "x",
          short_id: "abcd1234",
          slug: "iphone-13",
          title: "iPhone 13",
          price_pkr: 120000,
          status: "active",
          cover_image_path: null,
        },
      ],
    });
    const result = await readMyFavorites(client(state, { id: ME }));
    expect(result).toEqual({
      kind: "ok",
      data: [
        {
          listingId: "x",
          listing: {
            title: "iPhone 13",
            href: "/listing/iphone-13-abcd1234",
            pricePkr: 120000,
            coverUrl: null,
            status: "active",
          },
        },
        { listingId: "gone", listing: null },
      ],
    });
  });
});

describe("readMyNotifications", () => {
  it("reads own notifications and keeps only internal links", async () => {
    const state = createFakeState({
      notifications: [
        {
          id: "n1",
          user_id: ME,
          type: "new_message",
          title: "New message",
          body: "Salam",
          link: "/messages/c1",
          data: { sender_name: "Ali" },
          read_at: null,
          created_at: "2026-12-31T20:00:00Z",
        },
        {
          id: "n2",
          user_id: OTHER,
          type: "new_message",
          title: "x",
          body: null,
          link: null,
          data: {},
          read_at: null,
          created_at: null,
        },
      ],
    });
    const result = await readMyNotifications(client(state, { id: ME }));
    expect(result.kind === "ok" && result.data.map((n) => n.id)).toEqual(["n1"]);
    expect(result.kind === "ok" && result.data[0]?.senderName).toBe("Ali");
  });

  it("drops external or protocol-relative links", () => {
    expect(safeNotificationLink("/messages/1")).toBe("/messages/1");
    expect(safeNotificationLink("//evil.example")).toBeNull();
    expect(safeNotificationLink("https://evil.example")).toBeNull();
    expect(safeNotificationLink(null)).toBeNull();
  });
});
