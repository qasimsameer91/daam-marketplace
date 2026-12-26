import { NextRequest, NextResponse } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const getUser = vi.fn();
vi.mock("@supabase/ssr", () => ({
  createServerClient: vi.fn(() => ({ auth: { getUser }, rpc: vi.fn() })),
}));

// Locale routing itself is next-intl's job; here it just passes the request on.
vi.mock("next-intl/middleware", () => ({ default: () => () => NextResponse.next() }));

const { default: proxy } = await import("./proxy");

const req = (path: string) => new NextRequest(new URL(path, "https://daam.test"));

describe("proxy member gate", () => {
  beforeEach(() => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://example.supabase.co");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "anon");
    getUser.mockReset();
  });
  afterEach(() => vi.unstubAllEnvs());

  it("demo mode: member pages pass straight through, no Supabase call", async () => {
    vi.stubEnv("NEXT_PUBLIC_AUTH_MODE", "");
    const res = await proxy(req("/en/dashboard"));
    expect(res.headers.get("location")).toBeNull();
    expect(getUser).not.toHaveBeenCalled();
  });

  it("real mode: signed-out visitors go to the localized login with next", async () => {
    vi.stubEnv("NEXT_PUBLIC_AUTH_MODE", "real");
    getUser.mockResolvedValue({ data: { user: null }, error: null });
    const res = await proxy(req("/ur/dashboard/listings"));
    expect(res.status).toBe(307);
    expect(res.headers.get("location")).toBe(
      "https://daam.test/ur/login?next=%2Fdashboard%2Flistings",
    );
    expect(res.headers.get("cache-control")).toBe("private, no-store");
  });

  it("real mode: an Auth error counts as signed out", async () => {
    vi.stubEnv("NEXT_PUBLIC_AUTH_MODE", "real");
    getUser.mockRejectedValue(new Error("network"));
    const res = await proxy(req("/en/sell"));
    expect(res.headers.get("location")).toBe("https://daam.test/en/login?next=%2Fsell");
  });

  it("real mode: signed-in members get the page", async () => {
    vi.stubEnv("NEXT_PUBLIC_AUTH_MODE", "real");
    getUser.mockResolvedValue({ data: { user: { id: "u1" } }, error: null });
    const res = await proxy(req("/en/messages"));
    expect(res.headers.get("location")).toBeNull();
    expect(res.headers.get("cache-control")).toBe("private, no-store");
  });

  it("real mode: public pages and login are never gated", async () => {
    vi.stubEnv("NEXT_PUBLIC_AUTH_MODE", "real");
    for (const path of ["/en", "/en/login", "/ur/phones"]) {
      const res = await proxy(req(path));
      expect(res.headers.get("location")).toBeNull();
    }
    expect(getUser).not.toHaveBeenCalled();
  });

  it("admin console keeps its own lock in both modes", async () => {
    getUser.mockResolvedValue({ data: { user: null }, error: null });
    for (const mode of ["", "real"]) {
      vi.stubEnv("NEXT_PUBLIC_AUTH_MODE", mode);
      const res = await proxy(req("/en/admin/users"));
      expect(res.headers.get("location")).toBe("https://daam.test/en/admin-login");
    }
  });
});
