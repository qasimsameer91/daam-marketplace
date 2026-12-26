import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import messages from "@/messages/en.json";
import type { AccountSession } from "@/lib/auth/account-session";
import { RealLoginForm } from "./real-login-form";

const replace = vi.fn();
const refresh = vi.fn();
vi.mock("@/lib/i18n/navigation", () => ({
  Link: ({ href, children }: { href: string; children: React.ReactNode }) => (
    <a href={href}>{children}</a>
  ),
  useRouter: () => ({ replace, refresh, push: vi.fn() }),
}));
let nextParam: string | null = null;
vi.mock("next/navigation", () => ({
  useSearchParams: () => ({ get: () => nextParam }),
}));

let session: AccountSession = { status: "signed_out" };
vi.mock("@/lib/auth/account-session", () => ({
  useAccountSession: () => session,
  refreshAccountSession: vi.fn(async () => {
    session = {
      status: "signed_in",
      userId: "u1",
      displayName: "Ayesha",
      username: null,
      cityId: 1,
      citySlug: "lahore",
      needsOnboarding: false,
    };
  }),
  signOutAccount: vi.fn(async () => true),
}));

const sendPhoneCode = vi.fn();
const verifyPhoneCode = vi.fn();
vi.mock("@/lib/auth/user-auth-actions", () => ({
  sendPhoneCode: (...a: unknown[]) => sendPhoneCode(...a),
  verifyPhoneCode: (...a: unknown[]) => verifyPhoneCode(...a),
  saveOnboarding: vi.fn(),
}));

const renderForm = () =>
  render(
    <NextIntlClientProvider locale="en" messages={messages}>
      <RealLoginForm />
    </NextIntlClientProvider>,
  );

beforeEach(() => {
  session = { status: "signed_out" };
  nextParam = null;
  vi.clearAllMocks();
});
afterEach(cleanup);

describe("RealLoginForm", () => {
  it("refuses a non-Pakistani number without sending anything", async () => {
    renderForm();
    fireEvent.change(screen.getByLabelText("Mobile number"), { target: { value: "12345" } });
    fireEvent.click(screen.getByRole("button", { name: "Send code" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Pakistani mobile number");
    expect(sendPhoneCode).not.toHaveBeenCalled();
  });

  it("sends the code, shows the resend timer, verifies and goes to next", async () => {
    nextParam = "/sell";
    sendPhoneCode.mockResolvedValue({ ok: true, data: { resendIn: 60 } });
    verifyPhoneCode.mockResolvedValue({ ok: true, data: { needsOnboarding: false } });
    const { rerender } = renderForm();

    fireEvent.change(screen.getByLabelText("Mobile number"), {
      target: { value: "0300 1234567" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Send code" }));
    await waitFor(() => expect(sendPhoneCode).toHaveBeenCalledWith({ phone: "+923001234567" }));

    const code = await screen.findByLabelText("6-digit code");
    expect(screen.getByRole("button", { name: /Resend in \d+s/ })).toBeDisabled();
    fireEvent.change(code, { target: { value: "۱۲۳۴۵۶" } });
    expect(code).toHaveValue("123456");
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Verify and continue" }));
    });
    expect(verifyPhoneCode).toHaveBeenCalledWith({ phone: "+923001234567", code: "123456" });

    rerender(
      <NextIntlClientProvider locale="en" messages={messages}>
        <RealLoginForm />
      </NextIntlClientProvider>,
    );
    await waitFor(() => expect(replace).toHaveBeenCalledWith("/sell"));
  });

  it("shows a rate-limit error with the wait time", async () => {
    sendPhoneCode.mockResolvedValue({ ok: false, error: "rate_limited", retryIn: 30 });
    renderForm();
    fireEvent.change(screen.getByLabelText("Mobile number"), {
      target: { value: "03001234567" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Send code" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("wait 30 seconds");
    expect(screen.getByRole("button", { name: "Send code" })).toBeDisabled();
  });

  it("asks a signed-in member without a profile for name and city", () => {
    session = {
      status: "signed_in",
      userId: "u1",
      displayName: "",
      username: null,
      cityId: null,
      citySlug: null,
      needsOnboarding: true,
    };
    renderForm();
    expect(screen.getByRole("heading", { name: "Tell buyers who you are" })).toBeInTheDocument();
    expect(screen.getByLabelText("Your name")).toBeInTheDocument();
  });

  it("lets onboarding go on without cities when they can't be loaded", async () => {
    session = {
      status: "signed_in",
      userId: "u1",
      displayName: "",
      username: null,
      cityId: null,
      citySlug: null,
      needsOnboarding: true,
    };
    renderForm();
    expect(await screen.findByText(/Cities couldn't be loaded/)).toBeInTheDocument();
  });
});
