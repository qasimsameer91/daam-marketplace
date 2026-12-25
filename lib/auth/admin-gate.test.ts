// @vitest-environment node
import { describe, expect, it } from "vitest";
import { matchAdminPath, resolveStaffAccess, type StaffCheckClient } from "./admin-gate";

function client({
  user = true,
  userError = null as unknown,
  staff = true as unknown,
  roleError = null as unknown,
  throws = false,
} = {}): StaffCheckClient & { rpcCalls: string[] } {
  const rpcCalls: string[] = [];
  return {
    rpcCalls,
    auth: {
      getUser: async () => {
        if (throws) throw new Error("network");
        return { data: { user: user ? { id: "u1" } : null }, error: userError };
      },
    },
    rpc: async (fn) => {
      rpcCalls.push(fn);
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
  ])("ignores %s", (path) => {
    expect(matchAdminPath(path)).toBeNull();
  });
});
