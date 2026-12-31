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
import { saveMemberProfileCore } from "./profile-core";

const ME = "11111111-1111-4111-8111-111111111111";
const input = { displayName: "Qasim", username: "qasim", cityId: 20, bio: "Phones", locale: "ur" };

function client(
  state: FakeState,
  userId: string | null,
  opts: { updateError?: { code: string; message: string } } = {},
) {
  const fake = createFakeClient(state, "user", userId);
  const updateUser = vi.fn(async () => ({ data: { user: null }, error: null }));
  const from = (table: string) => {
    const q = (fake.from as (name: string) => object)(table);
    if (table === "profiles" && opts.updateError) {
      const err = opts.updateError;
      return Object.assign(q, {
        update: () => ({ eq: async () => ({ data: null, error: err }) }),
      });
    }
    return q;
  };
  return {
    client: {
      ...fake,
      from,
      auth: {
        getUser: async () => ({
          data: { user: userId ? { id: userId } : null },
          error: userId ? null : { message: "no session" },
        }),
        updateUser,
      },
    } as unknown as SupabaseClient<Database>,
    updateUser,
  };
}

const seed = () =>
  createFakeState({
    cities: [{ id: 20 }],
    profiles: [
      {
        id: ME,
        display_name: "",
        username: null,
        city_id: null,
        bio: null,
        locale: "en",
        role: "user",
      },
    ],
  });

describe("saveMemberProfileCore", () => {
  it("saves only the member-editable columns of their own row", async () => {
    const state = seed();
    const { client: c, updateUser } = client(state, ME);
    expect(await saveMemberProfileCore(c, input)).toEqual({ ok: true, data: { locale: "ur" } });
    expect(state.tables.profiles?.[0]).toMatchObject({
      display_name: "Qasim",
      username: "qasim",
      city_id: 20,
      bio: "Phones",
      locale: "ur",
      role: "user",
    });
    expect(updateUser).toHaveBeenCalledWith({ data: { daam_name: "Qasim", daam_city_id: 20 } });
  });

  it("refuses invalid input before touching the database", async () => {
    const state = seed();
    const { client: c } = client(state, ME);
    expect(await saveMemberProfileCore(c, { ...input, username: "A B" })).toEqual({
      ok: false,
      error: "invalid_username",
    });
    expect(state.log).toEqual([]);
  });

  it("needs a session", async () => {
    const { client: c } = client(seed(), null);
    expect(await saveMemberProfileCore(c, input)).toEqual({ ok: false, error: "no_session" });
  });

  it("refuses a city that doesn't exist", async () => {
    const { client: c } = client(seed(), ME);
    expect(await saveMemberProfileCore(c, { ...input, cityId: 99 })).toEqual({
      ok: false,
      error: "invalid_city",
    });
  });

  it("maps a duplicate username to username_taken", async () => {
    const { client: c } = client(seed(), ME, {
      updateError: { code: "23505", message: "duplicate key value" },
    });
    expect(await saveMemberProfileCore(c, input)).toEqual({ ok: false, error: "username_taken" });
  });
});
