import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import messages from "@/messages/en.json";
import { CART_KEY } from "@/lib/store/cart";
import { StoreCheckout } from "./store-checkout";

vi.mock("@/lib/i18n/navigation", () => ({
  Link: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
}));

function renderCheckout() {
  return render(
    <NextIntlClientProvider locale="en" messages={messages}>
      <StoreCheckout />
    </NextIntlClientProvider>,
  );
}

describe("StoreCheckout", () => {
  afterEach(cleanup);
  beforeEach(() => {
    window.localStorage.setItem(
      CART_KEY,
      JSON.stringify([
        { id: "p1", name: "Oppo A6s Pro", price: 105995, image: null, href: "/store/x", qty: 1 },
      ]),
    );
  });

  it("shows card-only payment and blocks Pay until the details are valid", async () => {
    renderCheckout();
    expect(await screen.findByText("Debit or credit card")).toBeInTheDocument();
    expect(screen.queryByText(/cash on delivery/i)).toHaveTextContent("No cash on delivery");
    fireEvent.click(screen.getByRole("button", { name: /Pay Rs/ }));
    expect(screen.getByText("Enter your full name.")).toBeInTheDocument();
    expect(screen.getByText("Enter your mobile number.")).toBeInTheDocument();
  });

  it("with valid details and no gateway, says card payment opens soon and charges nothing", async () => {
    renderCheckout();
    await screen.findByText("Debit or credit card");
    const fill = (label: RegExp, v: string) =>
      fireEvent.change(screen.getByLabelText(label), { target: { value: v } });
    fill(/^Full name/, "Ali Raza");
    fill(/^Mobile number/, "0300 1234567");
    fill(/^Email/, "ali@example.com");
    fill(/^City/, "Lahore");
    fill(/^Full address/, "House 12, Street 4, Model Town");
    fireEvent.click(screen.getByRole("button", { name: /Pay Rs/ }));
    expect(screen.getByRole("status")).toHaveTextContent("Card payment opens soon");
  });
});
