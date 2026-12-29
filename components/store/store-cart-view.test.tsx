import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { afterEach, describe, expect, it, vi } from "vitest";
import messages from "@/messages/en.json";
import { CART_KEY, readCart, writeCart } from "@/lib/store/cart";
import { StoreCartView } from "./store-cart-view";

vi.mock("@/components/daam/catalog-image", () => ({ CatalogImage: () => null }));
const toast = vi.hoisted(() => vi.fn());
vi.mock("sonner", () => ({ toast }));
vi.mock("@/lib/i18n/navigation", () => ({
  Link: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
}));

function renderCart(suggestions?: React.ReactNode) {
  return render(
    <NextIntlClientProvider locale="en" messages={messages}>
      <StoreCartView suggestions={suggestions} />
    </NextIntlClientProvider>,
  );
}

afterEach(() => {
  cleanup();
  toast.mockReset();
  window.localStorage.removeItem(CART_KEY);
});

describe("StoreCartView", () => {
  it("shows the empty state with suggestions", async () => {
    renderCart(<p>hot picks</p>);
    expect(await screen.findByText("Your cart is empty.")).toBeInTheDocument();
    expect(screen.getByText("hot picks")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Browse the store" })).toHaveAttribute(
      "href",
      "/store",
    );
  });

  it("shows line subtotals and a summary, links to checkout, and undoes a remove", async () => {
    writeCart([
      {
        id: "a",
        name: "Galaxy S24 (8GB/256GB)",
        price: 200000,
        image: null,
        href: "/store/a",
        qty: 2,
      },
      { id: "b", name: "Pixel 9", price: 150000, image: null, href: "/store/b", qty: 1 },
    ]);
    renderCart();
    expect(await screen.findByRole("link", { name: "Galaxy S24" })).toBeInTheDocument();
    expect(screen.getByText("8GB/256GB")).toBeInTheDocument();
    expect(screen.getByText("Rs 400,000")).toBeInTheDocument();
    expect(screen.getByText("Rs 200,000 each")).toBeInTheDocument();
    expect(screen.getAllByText("Rs 550,000").length).toBeGreaterThan(0);
    expect(screen.getByText("Calculated at checkout")).toBeInTheDocument();
    for (const a of screen.getAllByRole("link", { name: /Checkout/ }))
      expect(a).toHaveAttribute("href", expect.stringContaining("/store/checkout"));

    fireEvent.click(screen.getByRole("button", { name: "Remove Pixel 9 from cart" }));
    expect(readCart().map((i) => i.id)).toEqual(["a"]);
    expect(toast).toHaveBeenCalledTimes(1);
    const [message, opts] = toast.mock.calls[0]!;
    expect(message).toBe("Pixel 9 removed from your cart");
    act(() => opts.action.onClick());
    expect(readCart().map((i) => i.id)).toEqual(["a", "b"]);
  });
});
