// @vitest-environment node
import { describe, expect, it } from "vitest";
import { matchAdminPath, resolveStaffAccess, type StaffCheckClient } from "./admin-gate";

function client({
  user = true,
  userError = null as unknown,
  staff = true as unknown,
  roleError = null as unknown,
  throws = false,
  rpcThrows = false,
  appMetadata = undefined as Record<string, unknown> | null | undefined,
} = {}): StaffCheckClient & { rpcCalls: string[] } {
  const rpcCalls: string[] = [];
  return {
    rpcCalls,
    auth: {
      getUser: async () => {
        if (throws) throw new Error("network");
        return {
          data: { user: user ? { id: "u1", app_metadata: appMetadata } : null },
          error: userError,
        };
      },
    },
    rpc: async (fn) => {
      rpcCalls.push(fn);
      if (rpcThrows) throw new Error("rpc network");
      return { data: staff, error: roleError };
    },
  };
}

describe("resolveStaffAccess", () => {
  it("sends signed-out visitors to login without asking for a role", async () => {
    const c = client({ user: false });
    expect(await resolveStaffAccess(c)).toBe("signed_out");
    expect(c.rpcCalls).toEqual([]);
  });

  it("treats an auth error or a thrown request as signed out", async () => {
    expect(await resolveStaffAccess(client({ userError: new Error("bad jwt") }))).toBe(
      "signed_out",
    );
    expect(await resolveStaffAccess(client({ throws: true }))).toBe("signed_out");
  });

  it("forbids signed-in users who are not moderator/admin", async () => {
    expect(await resolveStaffAccess(client({ staff: false }))).toBe("forbidden");
  });

  it("fails closed when the role check errors or returns something odd", async () => {
    expect(await resolveStaffAccess(client({ roleError: new Error("rpc") }))).toBe("forbidden");
    expect(await resolveStaffAccess(client({ staff: "true" }))).toBe("forbidden");
    expect(await resolveStaffAccess(client({ staff: null }))).toBe("forbidden");
  });

  it("lets staff in, using the database is_moderator() check", async () => {
    const c = client();
    expect(await resolveStaffAccess(c)).toBe("staff");
    expect(c.rpcCalls).toEqual(["is_moderator"]);
  });
});

describe("resolveStaffAccess — claimed Daam admin (app_metadata.daam_admin)", () => {
  it("lets the claimed admin in without needing the profiles role check", async () => {
    const c = client({ appMetadata: { provider: "email", daam_admin: true }, staff: false });
    expect(await resolveStaffAccess(c)).toBe("staff");
    expect(c.rpcCalls).toEqual([]);
  });

  it("still lets the claimed admin in when the is_moderator RPC is broken", async () => {
    expect(
      await resolveStaffAccess(
        client({ appMetadata: { daam_admin: true }, roleError: new Error("no such function") }),
      ),
    ).toBe("staff");
    expect(
      await resolveStaffAccess(client({ appMetadata: { daam_admin: true }, rpcThrows: true })),
    ).toBe("staff");
  });

  it("only trusts a literal true", async () => {
    for (const value of ["true", 1, "yes", {}, null]) {
      expect(
        await resolveStaffAccess(client({ appMetadata: { daam_admin: value }, staff: false })),
      ).toBe("forbidden");
    }
    expect(await resolveStaffAccess(client({ appMetadata: null, staff: false }))).toBe("forbidden");
  });

  it("fails closed when the user is not the claimed admin and the RPC throws", async () => {
    expect(await resolveStaffAccess(client({ appMetadata: {}, rpcThrows: true }))).toBe(
      "forbidden",
    );
  });

  it("never lets a signed-out visitor in, whatever else is true", async () => {
    expect(
      await resolveStaffAccess(client({ user: false, appMetadata: { daam_admin: true } })),
    ).toBe("signed_out");
  });
});

describe("matchAdminPath", () => {
  it.each([
    ["/en/admin", "en"],
    ["/ur/admin", "ur"],
    ["/en/admin/", "en"],
    ["/ur/admin/users", "ur"],
    ["/en/admin/promotions/x", "en"],
  ])("guards %s", (path, locale) => {
    expect(matchAdminPath(path)).toBe(locale);
  });

  it.each([
    "/",
    "/en",
    "/en/administrator",
    "/en/phones/admin",
    "/fr/admin",
    "/admin",
    "/en/login",
    "/en/admin-login",
    "/ur/admin-login",
    "/en/admin-login/new-password",
  ])("ignores %s", (path) => {
    expect(matchAdminPath(path)).toBeNull();
  });
});
