// @vitest-environment node
import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const auth = { exchangeCodeForSession: vi.fn(), verifyOtp: vi.fn() };
vi.mock("@/lib/supabase/server", () => ({
  createServerSupabaseClient: vi.fn(async () => ({ auth })),
}));

const { GET } = await import("./route");

const BASE = "https://daam.test";
const call = (query: Record<string, string>) => {
  const url = new URL("/api/auth/callback", BASE);
  for (const [k, v] of Object.entries(query)) url.searchParams.set(k, v);
  return GET(new NextRequest(url));
};
const location = (res: Response) => {
  const url = new URL(res.headers.get("location")!);
  return url.pathname + url.search;
};

function env({ real }: { real: boolean }) {
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://example.supabase.co");
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "anon");
  vi.stubEnv("NEXT_PUBLIC_AUTH_MODE", real ? "real" : "");
}

const withDetails = { id: "u1", user_metadata: { daam_name: "Ayesha", daam_city_id: 3 } };
const newMember = { id: "u2", user_metadata: { full_name: "Google Name" } };

beforeEach(() => {
  vi.clearAllMocks();
  vi.unstubAllEnvs();
});
afterEach(() => vi.unstubAllEnvs());

describe("admin links (unchanged)", () => {
  beforeEach(() => env({ real: false }));

  it("exchanges the code and lands on the admin page", async () => {
    auth.exchangeCodeForSession.mockResolvedValue({ data: { user: withDetails }, error: null });
    const res = await call({ code: "abc", next: "/ur/admin-login/new-password" });
    expect(res.status).toBe(307);
    expect(location(res)).toBe("/ur/admin-login/new-password");
    expect(res.headers.get("cache-control")).toBe("private, no-store");
  });

  it("sends failures and foreign next values to admin-login", async () => {
    auth.exchangeCodeForSession.mockResolvedValue({ data: {}, error: { status: 400 } });
    expect(location(await call({ code: "bad", next: "/en/admin-login" }))).toBe(
      "/en/admin-login?notice=link_invalid",
    );
    auth.exchangeCodeForSession.mockResolvedValue({ data: { user: withDetails }, error: null });
    expect(location(await call({ code: "abc", next: "https://evil.example" }))).toBe(
      "/en/admin-login",
    );
  });

  it("ignores member targets while member sign-in is off", async () => {
    auth.exchangeCodeForSession.mockResolvedValue({ data: { user: withDetails }, error: null });
    expect(location(await call({ code: "abc", next: "/ur/login?next=/sell" }))).toBe(
      "/ur/admin-login",
    );
  });
});

describe("member links (NEXT_PUBLIC_AUTH_MODE=real)", () => {
  beforeEach(() => env({ real: true }));

  it("sends a member with name + city straight to next", async () => {
    auth.exchangeCodeForSession.mockResolvedValue({ data: { user: withDetails }, error: null });
    expect(location(await call({ code: "abc", next: "/ur/login?next=/sell" }))).toBe("/ur/sell");
  });

  it("sends a new member to the login page for onboarding, keeping next", async () => {
    auth.exchangeCodeForSession.mockResolvedValue({ data: { user: newMember }, error: null });
    expect(location(await call({ code: "abc", next: "/en/login?next=/messages" }))).toBe(
      "/en/login?next=%2Fmessages",
    );
  });

  it("handles the email-link token_hash variant", async () => {
    auth.verifyOtp.mockResolvedValue({ data: { user: withDetails }, error: null });
    expect(location(await call({ token_hash: "h", type: "magiclink", next: "/en/login" }))).toBe(
      "/en/dashboard",
    );
    expect(auth.verifyOtp).toHaveBeenCalledWith({ token_hash: "h", type: "magiclink" });
  });

  it("lands a reset link on the member new-password page", async () => {
    auth.exchangeCodeForSession.mockResolvedValue({ data: { user: withDetails }, error: null });
    expect(location(await call({ code: "abc", next: "/en/login/new-password" }))).toBe(
      "/en/login/new-password",
    );
  });

  it("never follows an unsafe member next", async () => {
    auth.exchangeCodeForSession.mockResolvedValue({ data: { user: withDetails }, error: null });
    expect(location(await call({ code: "abc", next: "/en/login?next=//evil.example/x" }))).toBe(
      "/en/dashboard",
    );
  });

  it("explains a cancelled Google sign-in and a bad link on the member login", async () => {
    expect(location(await call({ error: "access_denied", next: "/ur/login?next=/sell" }))).toBe(
      "/ur/login?notice=oauth_failed",
    );
    auth.exchangeCodeForSession.mockResolvedValue({ data: {}, error: { status: 400 } });
    expect(location(await call({ code: "used", next: "/en/login" }))).toBe(
      "/en/login?notice=link_invalid",
    );
    expect(location(await call({ next: "/en/login/new-password" }))).toBe(
      "/en/login?notice=link_invalid",
    );
  });
});
