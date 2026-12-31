import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import messages from "@/messages/en.json";
import type { AccountSession } from "@/lib/auth/account-session";
import { MemberAuth } from "./member-auth";

const replace = vi.fn();
const refresh = vi.fn();
vi.mock("@/lib/i18n/navigation", () => ({
  Link: ({ href, children }: { href: string; children: React.ReactNode }) => (
    <a href={href}>{children}</a>
  ),
  useRouter: () => ({ replace, refresh, push: vi.fn() }),
}));
let search: Record<string, string> = {};
vi.mock("next/navigation", () => ({
  useSearchParams: () => ({ get: (k: string) => search[k] ?? null }),
}));

const signedIn: AccountSession = {
  status: "signed_in",
  userId: "u1",
  email: "a@example.test",
  displayName: "Ayesha",
  suggestedName: "",
  username: null,
  cityId: 1,
  citySlug: "lahore",
  needsOnboarding: false,
  phoneVerified: false,
};
let session: AccountSession = { status: "signed_out" };
vi.mock("@/lib/auth/account-session", () => ({
  useAccountSession: () => session,
  refreshAccountSession: vi.fn(async () => {
    session = signedIn;
  }),
  signOutAccount: vi.fn(async () => true),
}));

const actions = {
  signInWithEmailPassword: vi.fn(),
  signUpWithEmailPassword: vi.fn(),
  resendConfirmationEmail: vi.fn(),
  sendEmailCode: vi.fn(),
  verifyEmailCode: vi.fn(),
  requestMemberPasswordReset: vi.fn(),
  startGoogleSignIn: vi.fn(),
  setMemberNewPassword: vi.fn(),
};
vi.mock("@/lib/auth/member-auth-actions", () => ({
  signInWithEmailPassword: (...a: unknown[]) => actions.signInWithEmailPassword(...a),
  signUpWithEmailPassword: (...a: unknown[]) => actions.signUpWithEmailPassword(...a),
  resendConfirmationEmail: (...a: unknown[]) => actions.resendConfirmationEmail(...a),
  sendEmailCode: (...a: unknown[]) => actions.sendEmailCode(...a),
  verifyEmailCode: (...a: unknown[]) => actions.verifyEmailCode(...a),
  requestMemberPasswordReset: (...a: unknown[]) => actions.requestMemberPasswordReset(...a),
  startGoogleSignIn: (...a: unknown[]) => actions.startGoogleSignIn(...a),
  setMemberNewPassword: (...a: unknown[]) => actions.setMemberNewPassword(...a),
}));
vi.mock("@/lib/auth/user-auth-actions", () => ({ saveOnboarding: vi.fn() }));
vi.mock("@/lib/supabase/client", () => ({
  createBrowserSupabaseClient: () => ({
    from: () => ({
      select: () => ({
        order: () => ({ order: async () => ({ data: [], error: null }) }),
      }),
    }),
  }),
}));

const renderAuth = (initialView?: "signin" | "signup") =>
  render(
    <NextIntlClientProvider locale="en" messages={messages}>
      <MemberAuth initialView={initialView} />
    </NextIntlClientProvider>,
  );

const type = (label: string | RegExp, value: string) =>
  fireEvent.change(screen.getByLabelText(label), { target: { value } });

beforeEach(() => {
  session = { status: "signed_out" };
  search = {};
  vi.clearAllMocks();
});
afterEach(cleanup);

describe("MemberAuth", () => {
  it("offers Google, email + password and an email code — no phone field", () => {
    renderAuth();
    expect(screen.getByRole("heading", { name: "Sign in to Pakfon" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Continue with Google" })).toBeInTheDocument();
    expect(screen.getByLabelText("Email")).toHaveAttribute("autocomplete", "email");
    expect(screen.getByLabelText("Password")).toHaveAttribute("type", "password");
    expect(screen.getByRole("button", { name: "Email me a code instead" })).toBeInTheDocument();
    expect(screen.queryByLabelText("Mobile number")).not.toBeInTheDocument();
  });

  it("starts Google sign-in with the locale and allow-listed next", async () => {
    search = { next: "/sell" };
    actions.startGoogleSignIn.mockResolvedValue({ ok: false, error: "provider_off" });
    renderAuth();
    fireEvent.click(screen.getByRole("button", { name: "Continue with Google" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("isn't switched on yet");
    expect(actions.startGoogleSignIn).toHaveBeenCalledWith({ locale: "en", next: "/sell" });
  });

  it("signs in with email + password and continues to next", async () => {
    search = { next: "/dashboard/listings" };
    actions.signInWithEmailPassword.mockResolvedValue({ ok: true, data: null });
    const view = renderAuth();
    type("Email", "a@example.test");
    type("Password", "secret-123");
    fireEvent.click(screen.getByRole("button", { name: "Sign in" }));
    await waitFor(() =>
      expect(actions.signInWithEmailPassword).toHaveBeenCalledWith({
        email: "a@example.test",
        password: "secret-123",
      }),
    );
    view.rerender(
      <NextIntlClientProvider locale="en" messages={messages}>
        <MemberAuth />
      </NextIntlClientProvider>,
    );
    await waitFor(() => expect(replace).toHaveBeenCalledWith("/dashboard/listings"));
  });

  it("offers to resend the confirmation email when the email isn't confirmed", async () => {
    actions.signInWithEmailPassword.mockResolvedValue({ ok: false, error: "not_confirmed" });
    actions.resendConfirmationEmail.mockResolvedValue({ ok: true, data: { resendIn: 60 } });
    renderAuth();
    type("Email", "a@example.test");
    type("Password", "secret-123");
    fireEvent.click(screen.getByRole("button", { name: "Sign in" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Confirm your email first");
    fireEvent.click(screen.getByRole("button", { name: "Send the email again" }));
    await waitFor(() =>
      expect(actions.resendConfirmationEmail).toHaveBeenCalledWith({
        email: "a@example.test",
        locale: "en",
        next: "/dashboard",
      }),
    );
    expect(await screen.findByRole("button", { name: /Send again in 60s/ })).toBeDisabled();
  });

  it("creates an account and says to check the email", async () => {
    actions.signUpWithEmailPassword.mockResolvedValue({
      ok: true,
      data: { status: "check_email" },
    });
    renderAuth("signup");
    expect(screen.getByRole("heading", { name: "Create your Pakfon account" })).toBeInTheDocument();
    expect(screen.getByLabelText("Password")).toHaveAttribute("autocomplete", "new-password");
    type("Email", "new@example.test");
    type("Password", "long-enough");
    fireEvent.click(screen.getByRole("button", { name: "Create account" }));
    expect(await screen.findByRole("heading", { name: "Check your email" })).toBeInTheDocument();
    expect(screen.getByText(/new@example\.test/)).toBeInTheDocument();
    expect(actions.signUpWithEmailPassword).toHaveBeenCalledWith({
      email: "new@example.test",
      password: "long-enough",
      locale: "en",
      next: "/dashboard",
    });
  });

  it("emails a code and verifies it", async () => {
    actions.sendEmailCode.mockResolvedValue({ ok: true, data: { resendIn: 60 } });
    actions.verifyEmailCode.mockResolvedValue({ ok: true, data: null });
    renderAuth();
    fireEvent.click(screen.getByRole("button", { name: "Email me a code instead" }));
    expect(screen.queryByLabelText("Password")).not.toBeInTheDocument();
    type("Email", "a@example.test");
    fireEvent.click(screen.getByRole("button", { name: "Email me a code" }));
    const code = await screen.findByLabelText("Code from the email");
    expect(code).toHaveAttribute("autocomplete", "one-time-code");
    expect(screen.getByRole("button", { name: /Send again in 60s/ })).toBeDisabled();
    fireEvent.change(code, { target: { value: "12 34 56" } });
    expect(code).toHaveValue("123456");
    fireEvent.click(screen.getByRole("button", { name: "Sign in" }));
    await waitFor(() =>
      expect(actions.verifyEmailCode).toHaveBeenCalledWith({
        email: "a@example.test",
        code: "123456",
      }),
    );
  });

  it("from the store checkout, opens on the email code and makes the account", async () => {
    search = { next: "/store/checkout", for: "checkout" };
    actions.sendEmailCode.mockResolvedValue({ ok: true, data: { resendIn: 60 } });
    actions.verifyEmailCode.mockResolvedValue({ ok: true, data: null });
    renderAuth("signup");
    expect(
      screen.getByRole("heading", { name: "Create your account to check out" }),
    ).toBeInTheDocument();
    expect(screen.queryByLabelText("Password")).not.toBeInTheDocument();
    type("Email", "a@example.test");
    fireEvent.click(screen.getByRole("button", { name: "Email me a code" }));
    await waitFor(() =>
      expect(actions.sendEmailCode).toHaveBeenCalledWith(
        expect.objectContaining({ email: "a@example.test", next: "/store/checkout" }),
      ),
    );
    const code = await screen.findByLabelText("Code from the email");
    fireEvent.change(code, { target: { value: "123456" } });
    fireEvent.click(screen.getByRole("button", { name: "Create account and continue" }));
    await waitFor(() => expect(actions.verifyEmailCode).toHaveBeenCalled());
  });

  it("asks for a reset link and never says whether the account exists", async () => {
    actions.requestMemberPasswordReset.mockResolvedValue({ ok: true, data: null });
    renderAuth();
    fireEvent.click(screen.getByRole("button", { name: "Forgot password?" }));
    expect(screen.queryByRole("button", { name: "Continue with Google" })).not.toBeInTheDocument();
    type("Email", "a@example.test");
    fireEvent.click(screen.getByRole("button", { name: "Send reset link" }));
    expect(await screen.findByText(/If there's a Pakfon account for/)).toBeInTheDocument();
    expect(actions.requestMemberPasswordReset).toHaveBeenCalledWith({
      email: "a@example.test",
      locale: "en",
    });
  });

  it("shows the notice for a failed Google sign-in", () => {
    search = { notice: "oauth_failed" };
    renderAuth();
    expect(screen.getByText(/Google sign-in didn't finish/)).toBeInTheDocument();
  });

  it("asks a new member for name + city, pre-filled from Google", async () => {
    session = { ...signedIn, displayName: "", suggestedName: "Ayesha Khan", needsOnboarding: true };
    renderAuth();
    expect(screen.getByRole("heading", { name: "Welcome to Pakfon" })).toBeInTheDocument();
    await act(async () => {});
    expect(screen.getByLabelText("Your name")).toHaveValue("Ayesha Khan");
  });

  it("shows who is signed in with continue + sign out", () => {
    session = signedIn;
    renderAuth();
    expect(screen.getByText("You're signed in as Ayesha.")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Continue" })).toHaveAttribute("href", "/dashboard");
    expect(screen.getByRole("button", { name: "Sign out" })).toBeInTheDocument();
  });
});
