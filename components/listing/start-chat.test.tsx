import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { afterEach, describe, expect, it, vi } from "vitest";
import enMessages from "@/messages/en.json";
import urMessages from "@/messages/ur.json";
import { StartChat } from "./start-chat";

const nav = vi.hoisted(() => ({ push: vi.fn() }));
const action = vi.hoisted(() => ({ startConversation: vi.fn() }));
vi.mock("@/lib/i18n/navigation", () => ({
  Link: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
  useRouter: () => nav,
}));
vi.mock("@/lib/messaging/actions", () => action);

const LISTING = "11111111-1111-4111-8111-111111111111";

function renderChat(enabled = true, locale: "en" | "ur" = "en") {
  return render(
    <NextIntlClientProvider locale={locale} messages={locale === "en" ? enMessages : urMessages}>
      <StartChat listingId={LISTING} enabled={enabled} />
    </NextIntlClientProvider>,
  );
}

afterEach(() => {
  cleanup();
  nav.push.mockReset();
  action.startConversation.mockReset();
});

describe("StartChat", () => {
  it("opens the conversation the server returns", async () => {
    action.startConversation.mockResolvedValue({ ok: true, data: { id: "c-1" } });
    renderChat();
    fireEvent.click(screen.getByRole("button", { name: "Chat with seller" }));
    await waitFor(() => expect(nav.push).toHaveBeenCalledWith("/messages/c-1"));
    expect(action.startConversation).toHaveBeenCalledWith({ listingId: LISTING });
  });

  it("asks a signed-out visitor to log in", async () => {
    action.startConversation.mockResolvedValue({ ok: false, error: "signed_out" });
    renderChat();
    fireEvent.click(screen.getByRole("button", { name: "Chat with seller" }));
    expect(await screen.findByText("Log in to chat with the seller")).toBeTruthy();
    expect(screen.getByRole("link", { name: "Log in" }).getAttribute("href")).toBe(
      "/login?next=/messages",
    );
    expect(nav.push).not.toHaveBeenCalled();
  });

  it("explains the seller's own listing and other failures", async () => {
    action.startConversation.mockResolvedValue({ ok: false, error: "own_listing" });
    renderChat();
    fireEvent.click(screen.getByRole("button", { name: "Chat with seller" }));
    expect(await screen.findByText("This is your listing")).toBeTruthy();
    cleanup();
    action.startConversation.mockRejectedValue(new Error("network"));
    renderChat();
    fireEvent.click(screen.getByRole("button", { name: "Chat with seller" }));
    expect(await screen.findByText("Couldn't open chat")).toBeTruthy();
  });

  it("stays off when the seller turned chat off, and says that contact is chat only", () => {
    renderChat(false);
    const button = screen.getByRole("button", { name: /Chat with seller/ }) as HTMLButtonElement;
    expect(button.disabled).toBe(true);
    expect(screen.getByText(/phone number is never shown/)).toBeTruthy();
  });

  it("has Urdu strings", () => {
    renderChat(true, "ur");
    expect(screen.getByRole("button", { name: "بیچنے والے سے چیٹ کریں" })).toBeTruthy();
  });
});
