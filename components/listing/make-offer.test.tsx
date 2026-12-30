import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { afterEach, describe, expect, it, vi } from "vitest";
import enMessages from "@/messages/en.json";
import urMessages from "@/messages/ur.json";
import { PENDING_OFFER_KEY } from "@/lib/listings/offer-thread";
import { MakeOffer } from "./make-offer";

const nav = vi.hoisted(() => ({ push: vi.fn() }));
const auth = vi.hoisted(() => ({ status: "demo" as string }));
vi.mock("@/lib/i18n/navigation", () => ({
  Link: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
  useRouter: () => nav,
}));
vi.mock("@/lib/auth/account-session", () => ({
  useAccountSession: () => ({ status: auth.status }),
}));

function renderOffer(
  props: Partial<React.ComponentProps<typeof MakeOffer>> = {},
  locale: "en" | "ur" = "en",
) {
  return render(
    <NextIntlClientProvider locale={locale} messages={locale === "en" ? enMessages : urMessages}>
      <MakeOffer
        threadId="l-abc1234"
        model="iPhone 15 Pro Max 256GB"
        askingPkr={489_999}
        negotiable
        chatEnabled
        {...props}
      />
    </NextIntlClientProvider>,
  );
}

const open = () => fireEvent.click(screen.getByRole("button", { name: /Make an offer/ }));

afterEach(() => {
  cleanup();
  nav.push.mockReset();
  auth.status = "demo";
  window.sessionStorage.clear();
});

describe("MakeOffer", () => {
  it("shows the asking price and 95% / 90% chips, then opens the preview chat", () => {
    renderOffer();
    open();
    const dialog = screen.getByRole("dialog");
    expect(within(dialog).getByText("Rs 489,999")).toBeInTheDocument();
    expect(within(dialog).getByText(/not notified/)).toBeInTheDocument();

    const chip = within(dialog).getByRole("button", { name: /Rs 465,500/ });
    expect(within(dialog).getByRole("button", { name: /Rs 441,000/ })).toBeInTheDocument();
    fireEvent.click(chip);
    expect(chip).toHaveAttribute("aria-pressed", "true");
    expect(within(dialog).getByRole("textbox")).toHaveValue("465500");
    expect(within(dialog).getByText(/5% below the asking price/)).toBeInTheDocument();

    fireEvent.click(within(dialog).getByRole("button", { name: /Send offer/ }));
    expect(nav.push).toHaveBeenCalledWith("/messages/l-abc1234");
    expect(JSON.parse(window.sessionStorage.getItem(PENDING_OFFER_KEY)!)).toMatchObject({
      thread: "l-abc1234",
      amount: 465_500,
    });
  });

  it("shows inline errors and sends nothing", () => {
    renderOffer();
    open();
    const dialog = screen.getByRole("dialog");
    const send = within(dialog).getByRole("button", { name: /Send offer/ });

    fireEvent.click(send);
    expect(within(dialog).getByRole("alert")).toHaveTextContent("Enter your offer in rupees.");

    fireEvent.change(within(dialog).getByRole("textbox"), { target: { value: "500000" } });
    fireEvent.click(send);
    expect(within(dialog).getByRole("alert")).toHaveTextContent(
      "above the asking price of Rs 489,999",
    );
    expect(within(dialog).getByRole("textbox")).toHaveAttribute("aria-invalid", "true");

    fireEvent.change(within(dialog).getByRole("textbox"), { target: { value: "500" } });
    fireEvent.click(send);
    expect(within(dialog).getByRole("alert")).toHaveTextContent("Rs 1,000 to Rs 2,000,000");

    expect(nav.push).not.toHaveBeenCalled();
    expect(window.sessionStorage.getItem(PENDING_OFFER_KEY)).toBeNull();
  });

  it("asks a signed-out buyer to sign in first (real sign-in), keeping the offer", () => {
    auth.status = "signed_out";
    renderOffer();
    open();
    const dialog = screen.getByRole("dialog");
    fireEvent.change(within(dialog).getByRole("textbox"), { target: { value: "4.5 lac" } });
    fireEvent.click(within(dialog).getByRole("button", { name: /Send offer/ }));

    expect(nav.push).not.toHaveBeenCalled();
    expect(screen.getByRole("dialog")).toHaveTextContent("Sign in to send your offer");
    expect(screen.getByRole("dialog")).toHaveTextContent("Rs 450,000");
    expect(screen.getByRole("link", { name: "Sign in" })).toHaveAttribute(
      "href",
      "/login?next=/messages/l-abc1234",
    );
    expect(window.sessionStorage.getItem(PENDING_OFFER_KEY)).not.toBeNull();
  });

  it("waits while the sign-in is being checked", () => {
    auth.status = "loading";
    renderOffer();
    open();
    expect(screen.getByRole("button", { name: /Checking sign-in/ })).toBeDisabled();
  });

  it("is off when the seller turned chat off, and notes a fixed price", () => {
    renderOffer({ chatEnabled: false });
    expect(screen.getByRole("button", { name: /Make an offer/ })).toBeDisabled();
    cleanup();
    renderOffer({ negotiable: false });
    open();
    expect(screen.getByRole("dialog")).toHaveTextContent("marked this price as fixed");
  });

  it("renders in Urdu", () => {
    renderOffer({}, "ur");
    fireEvent.click(screen.getByRole("button", { name: /آفر دیں/ }));
    expect(screen.getByRole("dialog")).toHaveTextContent("آفر بھیجیں");
    expect(screen.getByRole("dialog")).toHaveTextContent("5% کم");
  });
});
