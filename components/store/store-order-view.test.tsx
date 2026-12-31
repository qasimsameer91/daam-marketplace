import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import messages from "@/messages/en.json";
import { ORDER_SUMMARY_KEY } from "@/lib/store/order";
import { StoreOrderView } from "./store-order-view";

vi.mock("@/lib/i18n/navigation", () => ({
  Link: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
}));

const order = {
  version: 1,
  createdAt: "2026-12-31T10:00:00.000Z",
  lines: [{ id: "leather-booklet", name: "Booklet case", qty: 2, price: 2500 }],
  subtotal: 5000,
  giftWrap: 0,
  total: 5000,
  city: "Lahore",
  gift: {
    occasion: "birthday",
    message: "<script>alert(1)</script>\nLove, Ali",
    recipient: "Sara",
    hidePrices: true,
  },
};

function renderView() {
  return render(
    <NextIntlClientProvider locale="en" messages={messages}>
      <StoreOrderView />
    </NextIntlClientProvider>,
  );
}

describe("StoreOrderView", () => {
  afterEach(cleanup);
  beforeEach(() => window.sessionStorage.clear());

  it("shows the Gift badge, the message as plain text and a gift card download", async () => {
    window.sessionStorage.setItem(ORDER_SUMMARY_KEY, JSON.stringify(order));
    const { container } = renderView();
    expect(await screen.findByRole("heading", { name: /Your order/ })).toBeInTheDocument();
    expect(screen.getAllByText("Gift").length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText("Happy Birthday")).toBeInTheDocument();
    expect(screen.getByText("Sara")).toBeInTheDocument();
    expect(screen.getByText(/<script>alert\(1\)<\/script>/)).toBeInTheDocument();
    expect(container.querySelector("script")).toBeNull();
    expect(screen.getByText("Prices stay out of the parcel")).toBeInTheDocument();
    expect(screen.getByText(/Not placed yet/)).toBeInTheDocument();
    const preview = screen.getByRole("img", { name: "Gift card preview" });
    expect(preview.getAttribute("src")).toMatch(/^data:image\/svg\+xml/);
    expect(decodeURIComponent(preview.getAttribute("src") ?? "")).toContain(
      "&lt;script&gt;alert(1)&lt;/script&gt;",
    );

    const createObjectURL = vi.fn(() => "blob:card");
    const revokeObjectURL = vi.fn();
    Object.assign(URL, { createObjectURL, revokeObjectURL });
    const click = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {});
    fireEvent.click(screen.getByRole("button", { name: /Download gift card/ }));
    expect(createObjectURL).toHaveBeenCalledTimes(1);
    expect(click).toHaveBeenCalledTimes(1);
    click.mockRestore();
  });

  it("has no Gift badge for a plain order", async () => {
    window.sessionStorage.setItem(ORDER_SUMMARY_KEY, JSON.stringify({ ...order, gift: null }));
    renderView();
    expect(await screen.findByText("Booklet case")).toBeInTheDocument();
    expect(screen.queryByText("Gift")).toBeNull();
    expect(screen.queryByRole("button", { name: /Download gift card/ })).toBeNull();
  });

  it("empty and error states", async () => {
    renderView();
    expect(await screen.findByText("No order to show")).toBeInTheDocument();
    cleanup();
    window.sessionStorage.setItem(ORDER_SUMMARY_KEY, "{broken");
    renderView();
    expect(await screen.findByRole("alert")).toHaveTextContent("We couldn't read your order");
  });
});
