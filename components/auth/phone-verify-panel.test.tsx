import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import messages from "@/messages/en.json";
import { PhoneVerifyPanel } from "./phone-verify-panel";

vi.mock("@/lib/auth/account-session", () => ({ refreshAccountSession: vi.fn(async () => {}) }));
const sendPhoneVerifyCode = vi.fn();
const verifyPhoneVerifyCode = vi.fn();
vi.mock("@/lib/auth/user-auth-actions", () => ({
  sendPhoneVerifyCode: (...a: unknown[]) => sendPhoneVerifyCode(...a),
  verifyPhoneVerifyCode: (...a: unknown[]) => verifyPhoneVerifyCode(...a),
}));

const onVerified = vi.fn();
const outerSubmit = vi.fn((e: React.FormEvent) => e.preventDefault());
const renderPanel = () =>
  render(
    <NextIntlClientProvider locale="en" messages={messages}>
      {/* The panel sits inside the sell wizard's form. */}
      <form onSubmit={outerSubmit}>
        <PhoneVerifyPanel onVerified={onVerified} />
      </form>
    </NextIntlClientProvider>,
  );

beforeEach(() => vi.clearAllMocks());
afterEach(cleanup);

describe("PhoneVerifyPanel", () => {
  it("refuses a non-Pakistani number without sending anything", async () => {
    renderPanel();
    fireEvent.change(screen.getByLabelText("Mobile number"), { target: { value: "12345" } });
    fireEvent.click(screen.getByRole("button", { name: "Send code" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Pakistani mobile number");
    expect(sendPhoneVerifyCode).not.toHaveBeenCalled();
  });

  it("sends the code, verifies it and reports back — without submitting the wizard", async () => {
    sendPhoneVerifyCode.mockResolvedValue({
      ok: true,
      data: { status: "code_sent", resendIn: 60 },
    });
    verifyPhoneVerifyCode.mockResolvedValue({ ok: true, data: null });
    renderPanel();
    expect(screen.getByRole("heading", { name: "Verify your phone to post" })).toBeInTheDocument();
    const phone = screen.getByLabelText("Mobile number");
    fireEvent.change(phone, { target: { value: "0300 1234567" } });
    fireEvent.keyDown(phone, { key: "Enter" });
    await waitFor(() =>
      expect(sendPhoneVerifyCode).toHaveBeenCalledWith({ phone: "+923001234567" }),
    );
    const code = await screen.findByLabelText("6-digit code");
    expect(screen.getByRole("button", { name: "Resend in 60s" })).toBeDisabled();
    fireEvent.change(code, { target: { value: "123456" } });
    fireEvent.click(screen.getByRole("button", { name: "Verify and publish" }));
    await waitFor(() => expect(onVerified).toHaveBeenCalled());
    expect(verifyPhoneVerifyCode).toHaveBeenCalledWith({ phone: "+923001234567", code: "123456" });
    expect(outerSubmit).not.toHaveBeenCalled();
  });

  it("goes straight on when the number is already verified", async () => {
    sendPhoneVerifyCode.mockResolvedValue({ ok: true, data: { status: "verified" } });
    renderPanel();
    fireEvent.change(screen.getByLabelText("Mobile number"), {
      target: { value: "03001234567" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Send code" }));
    await waitFor(() => expect(onVerified).toHaveBeenCalled());
  });

  it("explains a number that's on another account", async () => {
    sendPhoneVerifyCode.mockResolvedValue({ ok: false, error: "phone_taken" });
    renderPanel();
    fireEvent.change(screen.getByLabelText("Mobile number"), {
      target: { value: "03001234567" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Send code" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("another Pakfon account");
    expect(onVerified).not.toHaveBeenCalled();
  });
});
