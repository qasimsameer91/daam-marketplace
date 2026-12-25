// @vitest-environment node
import { describe, expect, it } from "vitest";
import {
  claimAdmin,
  claimedAdmins,
  emailMayClaim,
  getClaimState,
  isDaamAdmin,
  listAllUsers,
  type AdminUsersClient,
  type ClaimUser,
} from "./admin-claim";

type Fake = AdminUsersClient & {
  users: ClaimUser[];
  updates: Array<{ id: string; app_metadata: Record<string, unknown> }>;
  listCalls: number;
};

/** In-memory Auth admin API with GoTrue-style app_metadata merge (null deletes a key). */
function fakeClient(
  users: ClaimUser[],
  {
    perPageCap = 1000,
    failListOnCall = [] as number[],
    failUpdate = false,
    onUpdate = undefined as ((fake: Fake, id: string) => void) | undefined,
    endlessPages = false,
  } = {},
): Fake {
  const fake: Fake = {
    users: users.map((u) => ({ ...u, app_metadata: { ...(u.app_metadata ?? {}) } })),
    updates: [],
    listCalls: 0,
    auth: {
      admin: {
        listUsers: async ({ page, perPage }) => {
          fake.listCalls++;
          if (failListOnCall.includes(fake.listCalls)) return { data: null, error: new Error("x") };
          const size = Math.min(perPage, perPageCap);
          if (endlessPages) {
            return {
              data: {
                users: Array.from({ length: size }, (_, i) => ({ id: `p${page}-${i}` })),
                nextPage: page + 1,
              },
              error: null,
            };
          }
          const slice = fake.users.slice((page - 1) * size, page * size);
          const more = page * size < fake.users.length;
          return { data: { users: slice, nextPage: more ? page + 1 : null }, error: null };
        },
        updateUserById: async (id, { app_metadata }) => {
          if (failUpdate) return { error: new Error("update failed") };
          fake.updates.push({ id, app_metadata });
          const user = fake.users.find((u) => u.id === id);
          if (!user) return { error: new Error("missing") };
          const merged: Record<string, unknown> = { ...(user.app_metadata ?? {}) };
          for (const [k, v] of Object.entries(app_metadata)) {
            if (v === null) delete merged[k];
            else merged[k] = v;
          }
          user.app_metadata = merged;
          onUpdate?.(fake, id);
          return { error: null };
        },
      },
    },
  };
  return fake;
}

const owner: ClaimUser = {
  id: "owner",
  email: "owner@example.com",
  created_at: "2026-12-20T10:00:00Z",
  app_metadata: { provider: "email" },
};
const other: ClaimUser = {
  id: "other",
  email: "other@example.com",
  created_at: "2026-12-21T10:00:00Z",
  app_metadata: { provider: "email" },
};

describe("isDaamAdmin / claimedAdmins", () => {
  it("only counts a literal true flag", () => {
    expect(isDaamAdmin({ app_metadata: { daam_admin: true } })).toBe(true);
    expect(isDaamAdmin({ app_metadata: { daam_admin: "true" } })).toBe(false);
    expect(isDaamAdmin({ app_metadata: null })).toBe(false);
    expect(isDaamAdmin(null)).toBe(false);
  });

  it("orders claimed admins earliest-created first, ties by id", () => {
    const flagged = (id: string, created_at?: string): ClaimUser => ({
      id,
      created_at,
      app_metadata: { daam_admin: true },
    });
    const list = claimedAdmins([
      flagged("c", "2026-12-22T00:00:00Z"),
      { id: "x", created_at: "2020-01-01T00:00:00Z" },
      flagged("b", "2026-12-21T00:00:00Z"),
      flagged("a", "2026-12-21T00:00:00Z"),
      flagged("no-date"),
    ]);
    expect(list.map((u) => u.id)).toEqual(["a", "b", "c", "no-date"]);
  });
});

describe("listAllUsers / getClaimState", () => {
  it("follows nextPage even when the server serves short pages", async () => {
    const many = Array.from({ length: 5 }, (_, i) => ({ id: `u${i}` }));
    const c = fakeClient([...many, { id: "late", app_metadata: { daam_admin: true } }], {
      perPageCap: 2,
    });
    expect((await listAllUsers(c)).length).toBe(6);
    expect(await getClaimState(c)).toBe("claimed");
  });

  it("reads the whole list when pages are full", async () => {
    const many: ClaimUser[] = Array.from({ length: 2500 }, (_, i) => ({ id: `u${i}` }));
    many.push({ id: "admin", app_metadata: { daam_admin: true } });
    const c = fakeClient(many);
    expect((await listAllUsers(c)).length).toBe(2501);
    expect(c.listCalls).toBe(3);
    expect(await getClaimState(c)).toBe("claimed");
  });

  it("reports unclaimed, and unknown when the list fails or never ends", async () => {
    expect(await getClaimState(fakeClient([owner, other]))).toBe("unclaimed");
    expect(await getClaimState(fakeClient([owner], { failListOnCall: [1] }))).toBe("unknown");
    expect(await getClaimState(fakeClient([], { endlessPages: true }))).toBe("unknown");
  });
});

describe("emailMayClaim", () => {
  it("allows anyone when no claim email is set", () => {
    expect(emailMayClaim("a@b.co", undefined)).toBe(true);
    expect(emailMayClaim("a@b.co", "  ")).toBe(true);
  });
  it("matches the set email case-insensitively", () => {
    expect(emailMayClaim("Owner@Example.com", "owner@example.com ")).toBe(true);
    expect(emailMayClaim("other@example.com", "owner@example.com")).toBe(false);
    expect(emailMayClaim(undefined, "owner@example.com")).toBe(false);
  });
});

describe("claimAdmin", () => {
  it("claims for the first account and keeps its other app_metadata", async () => {
    const c = fakeClient([owner, other]);
    expect(await claimAdmin(c, owner)).toEqual({ ok: true, already: false });
    expect(c.users.find((u) => u.id === "owner")?.app_metadata).toEqual({
      provider: "email",
      daam_admin: true,
    });
    expect(c.updates).toEqual([
      { id: "owner", app_metadata: { provider: "email", daam_admin: true } },
    ]);
  });

  it("refuses everyone else once an admin exists", async () => {
    const c = fakeClient([{ ...owner, app_metadata: { daam_admin: true } }, other]);
    expect(await claimAdmin(c, other)).toEqual({ ok: false, reason: "taken" });
    expect(c.updates).toEqual([]);
  });

  it("is a no-op success for the admin claiming again", async () => {
    const c = fakeClient([{ ...owner, app_metadata: { daam_admin: true } }]);
    expect(await claimAdmin(c, owner)).toEqual({ ok: true, already: true });
    expect(c.updates).toEqual([]);
  });

  it("respects ADMIN_CLAIM_EMAIL", async () => {
    const c = fakeClient([owner, other]);
    expect(await claimAdmin(c, other, { allowedEmail: "owner@example.com" })).toEqual({
      ok: false,
      reason: "not_allowed",
    });
    expect(c.listCalls).toBe(0);
  });

  it("fails closed when the user list can't be read first", async () => {
    const c = fakeClient([owner], { failListOnCall: [1] });
    expect(await claimAdmin(c, owner)).toEqual({ ok: false, reason: "failed" });
    expect(c.updates).toEqual([]);
  });

  it("reports failure when the update is refused", async () => {
    const c = fakeClient([owner], { failUpdate: true });
    expect(await claimAdmin(c, owner)).toEqual({ ok: false, reason: "failed" });
    expect(isDaamAdmin(c.users[0])).toBe(false);
  });

  it("rolls its own flag back when the re-check can't be read", async () => {
    const c = fakeClient([owner, other], { failListOnCall: [2] });
    expect(await claimAdmin(c, owner)).toEqual({ ok: false, reason: "failed" });
    expect(c.users.some(isDaamAdmin)).toBe(false);
    expect(c.users.find((u) => u.id === "owner")?.app_metadata).toEqual({ provider: "email" });
  });

  it("race: the earliest account keeps admin and the later one is unset", async () => {
    // While `other` claims, `owner` (older account) claims at the same moment.
    const c = fakeClient([owner, other], {
      onUpdate: (fake, id) => {
        if (id === "other") {
          const o = fake.users.find((u) => u.id === "owner")!;
          o.app_metadata = { ...o.app_metadata, daam_admin: true };
        }
      },
    });
    expect(await claimAdmin(c, other)).toEqual({ ok: false, reason: "taken" });
    expect(c.users.filter(isDaamAdmin).map((u) => u.id)).toEqual(["owner"]);
  });

  it("race: the earlier account wins even when it is the one finishing second", async () => {
    const c = fakeClient([owner, other], {
      onUpdate: (fake, id) => {
        if (id === "owner") {
          const o = fake.users.find((u) => u.id === "other")!;
          o.app_metadata = { ...o.app_metadata, daam_admin: true };
        }
      },
    });
    expect(await claimAdmin(c, owner)).toEqual({ ok: true, already: false });
    expect(c.users.filter(isDaamAdmin).map((u) => u.id)).toEqual(["owner"]);
  });
});
