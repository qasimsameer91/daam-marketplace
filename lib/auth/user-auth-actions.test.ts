// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

/** Chainable stand-in for `client.from(table)…` that resolves to `result`. */
function query(result: { data: unknown; error: unknown }) {
  const chain: Record<string, unknown> = {};
  for (const m of ["select", "eq", "update", "insert"]) chain[m] = vi.fn(() => chain);
  chain.maybeSingle = vi.fn(async () => result);
  chain.then = (resolve: (v: unknown) => unknown) => Promise.resolve(result).then(resolve);
  return chain;
}

const auth = {
  verifyOtp: vi.fn(),
  getUser: vi.fn(),
  updateUser: vi.fn(),
};
const from = vi.fn();
const rpc = vi.fn();
const adminFrom = vi.fn();
vi.mock("@/lib/supabase/server", () => ({
  createServerSupabaseClient: vi.fn(async () => ({ auth, from, rpc })),
}));
vi.mock("@/lib/supabase/admin", () => ({
  createAdminSupabaseClient: vi.fn(() => ({ from: adminFrom })),
}));

const { saveOnboarding, getSellerPhoneStatus, sendPhoneVerifyCode, verifyPhoneVerifyCode } =
  await import("./user-auth-actions");

function realMode({ phone = false }: { phone?: boolean } = {}) {
  vi.stubEnv("NEXT_PUBLIC_AUTH_MODE", "real");
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://example.supabase.co");
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "anon");
  vi.stubEnv("NEXT_PUBLIC_PHONE_VERIFY", phone ? "on" : "");
}

/** `from(table)` answers per table. */
function tables(map: Record<string, ReturnType<typeof query>>) {
  from.mockImplementation((table: string) => {
    const q = map[table];
    if (!q) throw new Error(`unexpected table ${table}`);
    return q;
  });
}

const member = {
  id: "u1",
  email: "a@example.test",
  phone: "",
  phone_confirmed_at: null as string | null,
  user_metadata: { daam_name: "Ayesha", daam_city_id: 3 } as Record<string, unknown>,
};

beforeEach(() => {
  vi.clearAllMocks();
  vi.unstubAllEnvs();
});
afterEach(() => vi.unstubAllEnvs());

describe("demo mode", () => {
  it("refuses every action and never calls Supabase", async () => {
    vi.stubEnv("NEXT_PUBLIC_AUTH_MODE", "");
    vi.stubEnv("NEXT_PUBLIC_PHONE_VERIFY", "on");
    const disabled = { ok: false, error: "disabled" };
    expect(await saveOnboarding({ displayName: "Ayesha", cityId: 1 })).toEqual(disabled);
    expect(await getSellerPhoneStatus()).toEqual(disabled);
    expect(await sendPhoneVerifyCode({ phone: "03001234567" })).toEqual(disabled);
    expect(await verifyPhoneVerifyCode({ phone: "03001234567", code: "123456" })).toEqual(disabled);
    expect(auth.getUser).not.toHaveBeenCalled();
    expect(auth.updateUser).not.toHaveBeenCalled();
  });
});

describe("saveOnboarding", () => {
  beforeEach(() => realMode());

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

  it("refuses a city that isn't in the cities table", async () => {
    auth.getUser.mockResolvedValue({ data: { user: member }, error: null });
    tables({ cities: query({ data: null, error: null }) });
    expect(await saveOnboarding({ displayName: "Ayesha", cityId: 999 })).toEqual({
      ok: false,
      error: "invalid_profile",
    });
    expect(auth.updateUser).not.toHaveBeenCalled();
  });

  it("saves name + city in user_metadata; no profile row needed", async () => {
    auth.getUser.mockResolvedValue({ data: { user: member }, error: null });
    auth.updateUser.mockResolvedValue({ data: { user: member }, error: null });
    const profiles = query({ data: [], error: null });
    tables({ cities: query({ data: { id: 3 }, error: null }), profiles });
    expect(await saveOnboarding({ displayName: " Ayesha  K ", cityId: 3 })).toEqual({
      ok: true,
      data: null,
    });
    expect(auth.updateUser).toHaveBeenCalledWith({
      data: { daam_name: "Ayesha K", daam_city_id: 3 },
    });
    expect(profiles.update).toHaveBeenCalledWith({ display_name: "Ayesha K", city_id: 3 });
    expect(profiles.eq).toHaveBeenCalledWith("id", "u1");
    expect(adminFrom).not.toHaveBeenCalled();
  });

  it("allows saving without a city when none could be chosen", async () => {
    auth.getUser.mockResolvedValue({ data: { user: member }, error: null });
    auth.updateUser.mockResolvedValue({ data: { user: member }, error: null });
    tables({ profiles: query({ data: [], error: null }) });
    expect(await saveOnboarding({ displayName: "Ayesha", cityId: null })).toEqual({
      ok: true,
      data: null,
    });
    expect(auth.updateUser).toHaveBeenCalledWith({
      data: { daam_name: "Ayesha", daam_city_id: null },
    });
  });

  it("reports a failed metadata save", async () => {
    auth.getUser.mockResolvedValue({ data: { user: member }, error: null });
    auth.updateUser.mockResolvedValue({ data: { user: null }, error: { status: 500 } });
    tables({ cities: query({ data: { id: 3 }, error: null }) });
    expect(await saveOnboarding({ displayName: "Ayesha", cityId: 3 })).toEqual({
      ok: false,
      error: "failed",
    });
  });
});

describe("getSellerPhoneStatus", () => {
  const withPhone = {
    display_name: "Ayesha",
    city_id: 3,
    phone_e164: "+920000000000",
    phone_verified_at: "2026-12-30T00:00:00Z",
  };
  const noPhone = { ...withPhone, phone_e164: null, phone_verified_at: null };

  it("reports a member with a confirmed phone as verified", async () => {
    realMode();
    auth.getUser.mockResolvedValue({ data: { user: member }, error: null });
    tables({ profiles: query({ data: withPhone, error: null }) });
    expect(await getSellerPhoneStatus()).toEqual({
      ok: true,
      data: { verified: true, phoneVerifyOn: false, needsDetails: false },
    });
  });

  it("a phone-less profile (from sign-up) may post only when the admin turned the rule off", async () => {
    realMode();
    auth.getUser.mockResolvedValue({ data: { user: member }, error: null });
    tables({ profiles: query({ data: noPhone, error: null }) });
    rpc.mockResolvedValue({ data: [{ phone_required: true }], error: null });
    expect(await getSellerPhoneStatus()).toMatchObject({ ok: true, data: { verified: false } });
    rpc.mockResolvedValue({ data: [{ phone_required: false }], error: null });
    expect(await getSellerPhoneStatus()).toMatchObject({ ok: true, data: { verified: true } });
    // Rule unreadable (e.g. migration not applied yet): the phone stays required.
    rpc.mockResolvedValue({ data: null, error: { message: "missing function" } });
    expect(await getSellerPhoneStatus()).toMatchObject({ ok: true, data: { verified: false } });
    expect(rpc).toHaveBeenCalledWith("posting_rules");
  });

  it("reports an email/Google member without a phone, and the phone flag", async () => {
    realMode({ phone: true });
    auth.getUser.mockResolvedValue({ data: { user: member }, error: null });
    tables({ profiles: query({ data: null, error: null }) });
    expect(await getSellerPhoneStatus()).toEqual({
      ok: true,
      data: { verified: false, phoneVerifyOn: true, needsDetails: false },
    });
  });

  it("says when name or city is still missing", async () => {
    realMode();
    auth.getUser.mockResolvedValue({
      data: { user: { ...member, user_metadata: { full_name: "Google Name" } } },
      error: null,
    });
    tables({ profiles: query({ data: null, error: null }) });
    expect(await getSellerPhoneStatus()).toMatchObject({
      ok: true,
      data: { verified: false, needsDetails: true },
    });
  });

  it("needs a session", async () => {
    realMode();
    auth.getUser.mockResolvedValue({ data: { user: null }, error: null });
    expect(await getSellerPhoneStatus()).toEqual({ ok: false, error: "no_session" });
  });
});

describe("sendPhoneVerifyCode", () => {
  it("is closed while NEXT_PUBLIC_PHONE_VERIFY is off", async () => {
    realMode({ phone: false });
    expect(await sendPhoneVerifyCode({ phone: "03001234567" })).toEqual({
      ok: false,
      error: "phone_off",
    });
    expect(auth.updateUser).not.toHaveBeenCalled();
  });

  it("asks Supabase to text a phone_change code to the E.164 number", async () => {
    realMode({ phone: true });
    auth.getUser.mockResolvedValue({ data: { user: member }, error: null });
    auth.updateUser.mockResolvedValue({ data: { user: member }, error: null });
    expect(await sendPhoneVerifyCode({ phone: "0300 1234567" })).toEqual({
      ok: true,
      data: { status: "code_sent", resendIn: 60 },
    });
    expect(auth.updateUser).toHaveBeenCalledWith({ phone: "+923001234567" });
  });

  it("refuses a bad number and needs a session", async () => {
    realMode({ phone: true });
    expect(await sendPhoneVerifyCode({ phone: "12345" })).toEqual({
      ok: false,
      error: "invalid_phone",
    });
    auth.getUser.mockResolvedValue({ data: { user: null }, error: null });
    expect(await sendPhoneVerifyCode({ phone: "03001234567" })).toEqual({
      ok: false,
      error: "no_session",
    });
    expect(auth.updateUser).not.toHaveBeenCalled();
  });

  it("maps a number on another account, rate limits and a missing SMS provider", async () => {
    realMode({ phone: true });
    auth.getUser.mockResolvedValue({ data: { user: member }, error: null });
    auth.updateUser.mockResolvedValueOnce({
      data: { user: null },
      error: { status: 422, code: "phone_exists", message: "x" },
    });
    expect(await sendPhoneVerifyCode({ phone: "03001234567" })).toEqual({
      ok: false,
      error: "phone_taken",
    });
    auth.updateUser.mockResolvedValueOnce({
      data: { user: null },
      error: {
        status: 429,
        code: "over_sms_send_rate_limit",
        message: "For security purposes, you can only request this after 37 seconds.",
      },
    });
    expect(await sendPhoneVerifyCode({ phone: "03001234567" })).toEqual({
      ok: false,
      error: "rate_limited",
      retryIn: 37,
    });
    auth.updateUser.mockResolvedValueOnce({
      data: { user: null },
      error: { status: 400, code: "sms_provider_disabled", message: "x" },
    });
    expect(await sendPhoneVerifyCode({ phone: "03001234567" })).toEqual({
      ok: false,
      error: "provider_off",
    });
  });

  it("skips the SMS when this number is already confirmed", async () => {
    realMode({ phone: true });
    auth.getUser.mockResolvedValue({
      data: {
        user: { ...member, phone: "923001234567", phone_confirmed_at: "2026-12-26T10:00:00Z" },
      },
      error: null,
    });
    tables({ profiles: query({ data: { id: "u1" }, error: null }) });
    expect(await sendPhoneVerifyCode({ phone: "03001234567" })).toEqual({
      ok: true,
      data: { status: "verified" },
    });
    expect(auth.updateUser).not.toHaveBeenCalled();
  });
});

describe("verifyPhoneVerifyCode", () => {
  const confirmed = {
    ...member,
    phone: "923001234567",
    phone_confirmed_at: "2026-12-26T10:00:00Z",
  };

  it("is closed while NEXT_PUBLIC_PHONE_VERIFY is off", async () => {
    realMode({ phone: false });
    expect(await verifyPhoneVerifyCode({ phone: "03001234567", code: "123456" })).toEqual({
      ok: false,
      error: "phone_off",
    });
    expect(auth.verifyOtp).not.toHaveBeenCalled();
  });

  it("verifies a phone_change code; the trigger's profile is enough", async () => {
    realMode({ phone: true });
    auth.verifyOtp.mockResolvedValue({ data: { user: confirmed }, error: null });
    auth.getUser.mockResolvedValue({ data: { user: confirmed }, error: null });
    tables({ profiles: query({ data: { id: "u1" }, error: null }) });
    expect(await verifyPhoneVerifyCode({ phone: "03001234567", code: "123456" })).toEqual({
      ok: true,
      data: null,
    });
    expect(auth.verifyOtp).toHaveBeenCalledWith({
      phone: "+923001234567",
      token: "123456",
      type: "phone_change",
    });
    expect(adminFrom).not.toHaveBeenCalled();
  });

  it("creates the profile with the service role from the Auth record if the trigger is missing", async () => {
    realMode({ phone: true });
    vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "service");
    auth.verifyOtp.mockResolvedValue({ data: { user: confirmed }, error: null });
    auth.getUser.mockResolvedValue({ data: { user: confirmed }, error: null });
    tables({ profiles: query({ data: null, error: null }) });
    const cities = query({ data: { id: 3 }, error: null });
    const insert = query({ data: null, error: null });
    adminFrom.mockImplementation((table: string) => (table === "cities" ? cities : insert));
    expect(await verifyPhoneVerifyCode({ phone: "03001234567", code: "123456" })).toEqual({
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

  it("says the account isn't set up when there's no row and no service key", async () => {
    realMode({ phone: true });
    auth.verifyOtp.mockResolvedValue({ data: { user: confirmed }, error: null });
    auth.getUser.mockResolvedValue({ data: { user: confirmed }, error: null });
    tables({ profiles: query({ data: null, error: null }) });
    expect(await verifyPhoneVerifyCode({ phone: "03001234567", code: "123456" })).toEqual({
      ok: false,
      error: "profile_missing",
    });
  });

  it("maps a wrong code and refuses a short one", async () => {
    realMode({ phone: true });
    auth.verifyOtp.mockResolvedValue({
      data: { user: null },
      error: { status: 403, code: "otp_expired", message: "Token has expired or is invalid" },
    });
    expect(await verifyPhoneVerifyCode({ phone: "03001234567", code: "000000" })).toEqual({
      ok: false,
      error: "code_wrong",
    });
    expect(await verifyPhoneVerifyCode({ phone: "03001234567", code: "123" })).toEqual({
      ok: false,
      error: "invalid_code",
    });
  });
});
