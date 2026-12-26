// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

/** Chainable stand-in for `client.from(table)…` that resolves to `result`. */
function query(result: { data: unknown; error: unknown }) {
  const chain: Record<string, unknown> = {};
  for (const m of ["select", "eq", "update", "insert"]) chain[m] = vi.fn(() => chain);
  chain.maybeSingle = vi.fn(async () => result);
  chain.then = (resolve: (v: unknown) => unknown) => Promise.resolve(result).then(resolve);
  return chain;
}

const auth = {
  signInWithOtp: vi.fn(),
  verifyOtp: vi.fn(),
  getUser: vi.fn(),
};
const from = vi.fn();
const adminFrom = vi.fn();
vi.mock("@/lib/supabase/server", () => ({
  createServerSupabaseClient: vi.fn(async () => ({ auth, from })),
}));
vi.mock("@/lib/supabase/admin", () => ({
  createAdminSupabaseClient: vi.fn(() => ({ from: adminFrom })),
}));

const { sendPhoneCode, verifyPhoneCode, saveOnboarding } = await import("./user-auth-actions");

function realMode() {
  vi.stubEnv("NEXT_PUBLIC_AUTH_MODE", "real");
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://example.supabase.co");
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "anon");
}

beforeEach(() => {
  vi.clearAllMocks();
  vi.unstubAllEnvs();
});
afterEach(() => vi.unstubAllEnvs());

describe("demo mode", () => {
  it("refuses every action and never calls Supabase", async () => {
    vi.stubEnv("NEXT_PUBLIC_AUTH_MODE", "");
    expect(await sendPhoneCode({ phone: "03001234567" })).toEqual({ ok: false, error: "disabled" });
    expect(await verifyPhoneCode({ phone: "03001234567", code: "123456" })).toEqual({
      ok: false,
      error: "disabled",
    });
    expect(await saveOnboarding({ displayName: "Ayesha", cityId: 1 })).toEqual({
      ok: false,
      error: "disabled",
    });
    expect(auth.signInWithOtp).not.toHaveBeenCalled();
    expect(auth.verifyOtp).not.toHaveBeenCalled();
  });
});

describe("sendPhoneCode", () => {
  beforeEach(realMode);

  it("sends an SMS code to the E.164 number", async () => {
    auth.signInWithOtp.mockResolvedValue({ data: {}, error: null });
    expect(await sendPhoneCode({ phone: "0300 1234567" })).toEqual({
      ok: true,
      data: { resendIn: 60 },
    });
    expect(auth.signInWithOtp).toHaveBeenCalledWith({
      phone: "+923001234567",
      options: { channel: "sms", shouldCreateUser: true },
    });
  });

  it("refuses a bad number without calling Supabase", async () => {
    expect(await sendPhoneCode({ phone: "12345" })).toEqual({ ok: false, error: "invalid_phone" });
    expect(auth.signInWithOtp).not.toHaveBeenCalled();
  });

  it("passes the wait time on a rate limit", async () => {
    auth.signInWithOtp.mockResolvedValue({
      error: {
        status: 429,
        code: "over_sms_send_rate_limit",
        message: "For security purposes, you can only request this after 37 seconds.",
      },
    });
    expect(await sendPhoneCode({ phone: "03001234567" })).toEqual({
      ok: false,
      error: "rate_limited",
      retryIn: 37,
    });
  });

  it("says when no SMS provider is set up", async () => {
    auth.signInWithOtp.mockResolvedValue({
      error: { status: 400, code: "phone_provider_disabled", message: "x" },
    });
    expect(await sendPhoneCode({ phone: "03001234567" })).toEqual({
      ok: false,
      error: "provider_off",
    });
  });
});

describe("verifyPhoneCode", () => {
  beforeEach(realMode);

  it("verifies and reports a profile that still needs onboarding", async () => {
    auth.verifyOtp.mockResolvedValue({ data: { user: { id: "u1" } }, error: null });
    from.mockReturnValue(query({ data: { display_name: "", city_id: null }, error: null }));
    expect(await verifyPhoneCode({ phone: "03001234567", code: "123456" })).toEqual({
      ok: true,
      data: { needsOnboarding: true },
    });
    expect(auth.verifyOtp).toHaveBeenCalledWith({
      phone: "+923001234567",
      token: "123456",
      type: "sms",
    });
  });

  it("reports a complete profile", async () => {
    auth.verifyOtp.mockResolvedValue({ data: { user: { id: "u1" } }, error: null });
    from.mockReturnValue(query({ data: { display_name: "Ayesha", city_id: 2 }, error: null }));
    expect(await verifyPhoneCode({ phone: "03001234567", code: "123456" })).toEqual({
      ok: true,
      data: { needsOnboarding: false },
    });
  });

  it("maps a wrong code and refuses a short one", async () => {
    auth.verifyOtp.mockResolvedValue({
      data: { user: null },
      error: { status: 403, code: "otp_expired", message: "Token has expired or is invalid" },
    });
    expect(await verifyPhoneCode({ phone: "03001234567", code: "000000" })).toEqual({
      ok: false,
      error: "code_wrong",
    });
    expect(await verifyPhoneCode({ phone: "03001234567", code: "123" })).toEqual({
      ok: false,
      error: "invalid_code",
    });
  });
});

describe("saveOnboarding", () => {
  beforeEach(realMode);

  it("needs a session", async () => {
    auth.getUser.mockResolvedValue({ data: { user: null }, error: null });
    expect(await saveOnboarding({ displayName: "Ayesha", cityId: 1 })).toEqual({
      ok: false,
      error: "no_session",
    });
  });

  it("refuses an invalid name before touching Supabase", async () => {
    expect(await saveOnboarding({ displayName: "A", cityId: 1 })).toEqual({
      ok: false,
      error: "invalid_profile",
    });
    expect(auth.getUser).not.toHaveBeenCalled();
  });

  it("updates the member's own profile", async () => {
    auth.getUser.mockResolvedValue({ data: { user: { id: "u1" } }, error: null });
    const q = query({ data: [{ id: "u1" }], error: null });
    from.mockReturnValue(q);
    expect(await saveOnboarding({ displayName: " Ayesha ", cityId: 3 })).toEqual({
      ok: true,
      data: null,
    });
    expect(q.update).toHaveBeenCalledWith({ display_name: "Ayesha", city_id: 3 });
    expect(q.eq).toHaveBeenCalledWith("id", "u1");
    expect(adminFrom).not.toHaveBeenCalled();
  });

  it("creates a missing profile from the Auth record's verified phone (service role)", async () => {
    vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "service");
    auth.getUser.mockResolvedValue({
      data: {
        user: { id: "u1", phone: "923001234567", phone_confirmed_at: "2026-12-26T10:00:00Z" },
      },
      error: null,
    });
    from.mockReturnValue(query({ data: [], error: null }));
    const insert = query({ data: null, error: null });
    adminFrom.mockReturnValue(insert);
    expect(await saveOnboarding({ displayName: "Ayesha", cityId: 3 })).toEqual({
      ok: true,
      data: null,
    });
    expect(insert.insert).toHaveBeenCalledWith({
      id: "u1",
      display_name: "Ayesha",
      city_id: 3,
      phone_e164: "+923001234567",
      phone_verified_at: "2026-12-26T10:00:00Z",
    });
  });

  it("says the account isn't set up when there's no row and no way to make one", async () => {
    auth.getUser.mockResolvedValue({
      data: { user: { id: "u1", phone: "923001234567", phone_confirmed_at: null } },
      error: null,
    });
    from.mockReturnValue(query({ data: [], error: null }));
    expect(await saveOnboarding({ displayName: "Ayesha", cityId: 3 })).toEqual({
      ok: false,
      error: "profile_missing",
    });
  });
});
