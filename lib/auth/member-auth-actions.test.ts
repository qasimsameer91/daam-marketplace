// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

const auth = {
  signInWithPassword: vi.fn(),
  signUp: vi.fn(),
  resend: vi.fn(),
  signInWithOtp: vi.fn(),
  verifyOtp: vi.fn(),
  resetPasswordForEmail: vi.fn(),
  getUser: vi.fn(),
  updateUser: vi.fn(),
  signInWithOAuth: vi.fn(),
};
vi.mock("@/lib/supabase/server", () => ({
  createServerSupabaseClient: vi.fn(async () => ({ auth })),
}));
let origin: string | null = "https://daam.test";
vi.mock("./request-origin", () => ({ requestOrigin: vi.fn(async () => origin) }));

const actions = await import("./member-auth-actions");
const {
  signInWithEmailPassword,
  signUpWithEmailPassword,
  resendConfirmationEmail,
  sendEmailCode,
  verifyEmailCode,
  requestMemberPasswordReset,
  setMemberNewPassword,
  startGoogleSignIn,
} = actions;

const SUPABASE = "https://example.supabase.co";
function realMode() {
  vi.stubEnv("NEXT_PUBLIC_AUTH_MODE", "real");
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", SUPABASE);
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "anon");
}

const fetchMock = vi.fn();
beforeEach(() => {
  vi.clearAllMocks();
  vi.unstubAllEnvs();
  origin = "https://daam.test";
  vi.stubGlobal("fetch", fetchMock);
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

const callback = (next: string) =>
  `https://daam.test/api/auth/callback?next=${encodeURIComponent(next)}`;

describe("demo mode", () => {
  it("refuses every action and never calls Supabase", async () => {
    vi.stubEnv("NEXT_PUBLIC_AUTH_MODE", "");
    const disabled = { ok: false, error: "disabled" };
    const email = "a@example.test";
    expect(await signInWithEmailPassword({ email, password: "secret-123" })).toEqual(disabled);
    expect(await signUpWithEmailPassword({ email, password: "secret-123", locale: "en" })).toEqual(
      disabled,
    );
    expect(await resendConfirmationEmail({ email, locale: "en" })).toEqual(disabled);
    expect(await sendEmailCode({ email, locale: "en" })).toEqual(disabled);
    expect(await verifyEmailCode({ email, code: "123456" })).toEqual(disabled);
    expect(await requestMemberPasswordReset({ email, locale: "en" })).toEqual(disabled);
    expect(await setMemberNewPassword({ password: "x", confirm: "x" })).toEqual(disabled);
    expect(await startGoogleSignIn({ locale: "en" })).toEqual(disabled);
    for (const fn of Object.values(auth)) expect(fn).not.toHaveBeenCalled();
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe("signInWithEmailPassword", () => {
  beforeEach(realMode);

  it("signs in with a trimmed, lower-case email", async () => {
    auth.signInWithPassword.mockResolvedValue({ data: {}, error: null });
    expect(
      await signInWithEmailPassword({ email: " Ayesha@Example.TEST ", password: "pw" }),
    ).toEqual({ ok: true, data: null });
    expect(auth.signInWithPassword).toHaveBeenCalledWith({
      email: "ayesha@example.test",
      password: "pw",
    });
  });

  it("validates before calling Supabase", async () => {
    expect(await signInWithEmailPassword({ email: "nope", password: "pw" })).toEqual({
      ok: false,
      error: "invalid_email",
    });
    expect(await signInWithEmailPassword({ email: "a@example.test", password: "" })).toEqual({
      ok: false,
      error: "invalid_password",
    });
    expect(auth.signInWithPassword).not.toHaveBeenCalled();
  });

  it("maps wrong credentials, unconfirmed email and rate limits", async () => {
    auth.signInWithPassword.mockResolvedValueOnce({
      error: { status: 400, code: "invalid_credentials", message: "Invalid login credentials" },
    });
    expect(await signInWithEmailPassword({ email: "a@example.test", password: "pw" })).toEqual({
      ok: false,
      error: "credentials",
    });
    auth.signInWithPassword.mockResolvedValueOnce({
      error: { status: 400, code: "email_not_confirmed", message: "Email not confirmed" },
    });
    expect(await signInWithEmailPassword({ email: "a@example.test", password: "pw" })).toEqual({
      ok: false,
      error: "not_confirmed",
    });
    auth.signInWithPassword.mockResolvedValueOnce({
      error: { status: 429, code: "over_request_rate_limit", message: "x" },
    });
    expect(await signInWithEmailPassword({ email: "a@example.test", password: "pw" })).toEqual({
      ok: false,
      error: "rate_limited",
      retryIn: 60,
    });
  });

  it("says when the service can't be reached", async () => {
    auth.signInWithPassword.mockRejectedValue(new TypeError("fetch failed"));
    expect(await signInWithEmailPassword({ email: "a@example.test", password: "pw" })).toEqual({
      ok: false,
      error: "unreachable",
    });
  });
});

describe("signUpWithEmailPassword", () => {
  beforeEach(realMode);

  it("asks for email confirmation, with a link back through the callback to the member page", async () => {
    auth.signUp.mockResolvedValue({ data: { user: { id: "u1" }, session: null }, error: null });
    expect(
      await signUpWithEmailPassword({
        email: "a@example.test",
        password: "long-enough",
        locale: "ur",
        next: "/sell",
      }),
    ).toEqual({ ok: true, data: { status: "check_email" } });
    expect(auth.signUp).toHaveBeenCalledWith({
      email: "a@example.test",
      password: "long-enough",
      options: { emailRedirectTo: callback("/ur/login?next=%2Fsell") },
    });
  });

  it("signs straight in when the project doesn't confirm emails", async () => {
    auth.signUp.mockResolvedValue({ data: { user: { id: "u1" }, session: {} }, error: null });
    expect(
      await signUpWithEmailPassword({
        email: "a@example.test",
        password: "long-enough",
        locale: "en",
      }),
    ).toEqual({ ok: true, data: { status: "signed_in" } });
  });

  it("never puts an unsafe next into the email link", async () => {
    auth.signUp.mockResolvedValue({ data: { session: null }, error: null });
    await signUpWithEmailPassword({
      email: "a@example.test",
      password: "long-enough",
      locale: "en",
      next: "//evil.example/x",
    });
    expect(auth.signUp.mock.calls[0]![0].options.emailRedirectTo).toBe(callback("/en/login"));
  });

  it("refuses a short password and maps weak passwords", async () => {
    expect(
      await signUpWithEmailPassword({ email: "a@example.test", password: "short", locale: "en" }),
    ).toEqual({ ok: false, error: "invalid_password" });
    auth.signUp.mockResolvedValue({
      data: {},
      error: { status: 422, code: "weak_password", message: "x" },
    });
    expect(
      await signUpWithEmailPassword({
        email: "a@example.test",
        password: "password",
        locale: "en",
      }),
    ).toEqual({ ok: false, error: "weak_password" });
  });
});

describe("resendConfirmationEmail", () => {
  beforeEach(realMode);

  it("resends a signup email and hides other errors", async () => {
    auth.resend.mockResolvedValueOnce({ data: {}, error: null });
    expect(await resendConfirmationEmail({ email: "a@example.test", locale: "en" })).toEqual({
      ok: true,
      data: { resendIn: 60 },
    });
    expect(auth.resend).toHaveBeenCalledWith({
      type: "signup",
      email: "a@example.test",
      options: { emailRedirectTo: callback("/en/login") },
    });
    auth.resend.mockResolvedValueOnce({ data: {}, error: { status: 400, code: "x" } });
    expect(await resendConfirmationEmail({ email: "a@example.test", locale: "en" })).toEqual({
      ok: true,
      data: { resendIn: 60 },
    });
  });
});

describe("email code", () => {
  beforeEach(realMode);

  it("sends a code that can create the account, with a link fallback", async () => {
    auth.signInWithOtp.mockResolvedValue({ data: {}, error: null });
    expect(
      await sendEmailCode({ email: "a@example.test", locale: "en", next: "/dashboard/listings" }),
    ).toEqual({ ok: true, data: { resendIn: 60 } });
    expect(auth.signInWithOtp).toHaveBeenCalledWith({
      email: "a@example.test",
      options: {
        shouldCreateUser: true,
        emailRedirectTo: callback("/en/login?next=%2Fdashboard%2Flistings"),
      },
    });
  });

  it("verifies a 6-digit code (Urdu digits too) as type email", async () => {
    auth.verifyOtp.mockResolvedValue({ data: { session: {}, user: { id: "u1" } }, error: null });
    expect(await verifyEmailCode({ email: "a@example.test", code: "۱۲۳ ۴۵۶" })).toEqual({
      ok: true,
      data: null,
    });
    expect(auth.verifyOtp).toHaveBeenCalledWith({
      email: "a@example.test",
      token: "123456",
      type: "email",
    });
  });

  it("refuses a short code and maps a wrong one", async () => {
    expect(await verifyEmailCode({ email: "a@example.test", code: "123" })).toEqual({
      ok: false,
      error: "invalid_code",
    });
    auth.verifyOtp.mockResolvedValue({
      data: {},
      error: { status: 403, code: "otp_expired", message: "Token has expired or is invalid" },
    });
    expect(await verifyEmailCode({ email: "a@example.test", code: "000000" })).toEqual({
      ok: false,
      error: "code_wrong",
    });
  });
});

describe("password reset", () => {
  beforeEach(realMode);

  it("always answers sent, with the member new-password page as the target", async () => {
    auth.resetPasswordForEmail.mockResolvedValueOnce({ data: {}, error: null });
    expect(await requestMemberPasswordReset({ email: "a@example.test", locale: "ur" })).toEqual({
      ok: true,
      data: null,
    });
    expect(auth.resetPasswordForEmail).toHaveBeenCalledWith("a@example.test", {
      redirectTo: callback("/ur/login/new-password"),
    });
    auth.resetPasswordForEmail.mockResolvedValueOnce({
      data: {},
      error: { status: 400, code: "user_not_found" },
    });
    expect(await requestMemberPasswordReset({ email: "b@example.test", locale: "en" })).toEqual({
      ok: true,
      data: null,
    });
  });

  it("sets a new password only with a session and matching fields", async () => {
    expect(await setMemberNewPassword({ password: "long-enough", confirm: "different" })).toEqual({
      ok: false,
      error: "password_mismatch",
    });
    auth.getUser.mockResolvedValueOnce({ data: { user: null } });
    expect(await setMemberNewPassword({ password: "long-enough", confirm: "long-enough" })).toEqual(
      { ok: false, error: "no_session" },
    );
    auth.getUser.mockResolvedValueOnce({ data: { user: { id: "u1" } } });
    auth.updateUser.mockResolvedValueOnce({ data: {}, error: null });
    expect(await setMemberNewPassword({ password: "long-enough", confirm: "long-enough" })).toEqual(
      { ok: true, data: null },
    );
    expect(auth.updateUser).toHaveBeenCalledWith({ password: "long-enough" });
  });
});

describe("startGoogleSignIn", () => {
  beforeEach(realMode);
  const settings = (google: boolean) =>
    fetchMock.mockResolvedValue({
      ok: true,
      json: async () => ({ external: { google, email: true } }),
    });

  it("says Google is off when the provider isn't enabled in Supabase", async () => {
    settings(false);
    expect(await startGoogleSignIn({ locale: "en" })).toEqual({
      ok: false,
      error: "provider_off",
    });
    expect(fetchMock).toHaveBeenCalledWith(`${SUPABASE}/auth/v1/settings`, {
      headers: { apikey: "anon" },
      cache: "no-store",
    });
    expect(auth.signInWithOAuth).not.toHaveBeenCalled();
  });

  it("returns this project's authorize URL with the callback as redirect", async () => {
    settings(true);
    const url = `${SUPABASE}/auth/v1/authorize?provider=google&redirect_to=x`;
    auth.signInWithOAuth.mockResolvedValue({ data: { url }, error: null });
    expect(await startGoogleSignIn({ locale: "ur", next: "/sell" })).toEqual({
      ok: true,
      data: { url },
    });
    expect(auth.signInWithOAuth).toHaveBeenCalledWith({
      provider: "google",
      options: { redirectTo: callback("/ur/login?next=%2Fsell") },
    });
  });

  it("refuses to send the browser anywhere else", async () => {
    settings(true);
    auth.signInWithOAuth.mockResolvedValue({
      data: { url: "https://evil.example/auth/v1/authorize" },
      error: null,
    });
    expect(await startGoogleSignIn({ locale: "en" })).toEqual({ ok: false, error: "failed" });
  });

  it("says when Supabase can't be reached", async () => {
    fetchMock.mockRejectedValue(new TypeError("fetch failed"));
    expect(await startGoogleSignIn({ locale: "en" })).toEqual({
      ok: false,
      error: "unreachable",
    });
  });
});
