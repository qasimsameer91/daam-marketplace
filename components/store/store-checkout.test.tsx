import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import messages from "@/messages/en.json";
import { CART_KEY } from "@/lib/store/cart";
import { ORDER_SUMMARY_KEY } from "@/lib/store/order";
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

  function fillDetails() {
    const fill = (label: RegExp, v: string) =>
      fireEvent.change(screen.getByLabelText(label), { target: { value: v } });
    fill(/^Full name/, "Ali Raza");
    fill(/^Mobile number/, "0300 1234567");
    fill(/^Email/, "ali@example.com");
    fill(/^City/, "Lahore");
    fill(/^Full address/, "House 12, Street 4, Model Town");
  }

  it("gift mode: occasion, message with a live counter, prices hidden by default, free", async () => {
    window.sessionStorage.clear();
    renderCheckout();
    await screen.findByText("Debit or credit card");
    const sw = screen.getByRole("switch", { name: /This is a gift/ });
    expect(sw).toHaveAttribute("aria-checked", "false");
    expect(screen.queryByLabelText(/^Card message/)).toBeNull();
    fireEvent.click(sw);
    expect(sw).toHaveAttribute("aria-checked", "true");
    fireEvent.click(screen.getByRole("radio", { name: "Eid Mubarak" }));
    expect(screen.getByRole("checkbox", { name: /Hide prices in the parcel/ })).toBeChecked();
    const message = screen.getByLabelText(/^Card message/);
    expect(message).toHaveAttribute("maxLength", "200");
    fireEvent.change(message, { target: { value: "<script>alert(1)</script> عید مبارک" } });
    expect(screen.getByText("35/200")).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText(/^Recipient's name/), { target: { value: "Ayesha" } });
    expect(screen.getAllByText("Free").length).toBeGreaterThan(0);
    fillDetails();
    fireEvent.click(screen.getByRole("button", { name: /Pay Rs 105,995 by card/ }));
    expect(screen.getByRole("status")).toHaveTextContent("Card payment opens soon");
    expect(screen.getByRole("link", { name: /See your order and gift card/ })).toHaveAttribute(
      "href",
      "/store/checkout/order",
    );
    const saved = JSON.parse(window.sessionStorage.getItem(ORDER_SUMMARY_KEY) ?? "{}");
    expect(saved.gift).toEqual({
      occasion: "eid",
      message: "<script>alert(1)</script> عید مبارک",
      recipient: "Ayesha",
      hidePrices: true,
    });
    expect(saved.total).toBe(105995);
    expect(JSON.stringify(saved)).not.toContain("1234567");
    expect(JSON.stringify(saved)).not.toContain("Model Town");
  });

  it("calls out gift mode when the cart has a case", async () => {
    window.localStorage.setItem(
      CART_KEY,
      JSON.stringify([
        {
          id: "leather-booklet",
          name: "Booklet case",
          price: 2500,
          image: null,
          href: "/x",
          qty: 1,
        },
      ]),
    );
    renderCheckout();
    expect(await screen.findByText("Cases make a lovely gift")).toBeInTheDocument();
  });
});
