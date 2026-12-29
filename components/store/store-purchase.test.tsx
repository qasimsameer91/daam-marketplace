import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { afterEach, describe, expect, it, vi } from "vitest";
import enMessages from "@/messages/en.json";
import urMessages from "@/messages/ur.json";
import { CART_KEY, readCart } from "@/lib/store/cart";
import type { VariantOption } from "@/lib/store/variants";
import { StorePurchase } from "./store-purchase";

const push = vi.hoisted(() => vi.fn());
vi.mock("sonner", () => ({ toast: { success: vi.fn() } }));
vi.mock("@/hooks/use-add-to-cart-signature", () => ({
  useAddToCartSignature: () => (_el: HTMLElement, add: () => void) => add(),
}));
vi.mock("@/lib/i18n/navigation", () => ({
  Link: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
  useRouter: () => ({ push }),
}));

const variants: VariantOption[] = [
  { key: "8-256", label: "8GB / 256GB", priced: true, href: null },
  { key: "8-512", label: "8GB / 512GB", priced: false, href: null },
  { key: "12-1024", label: "12GB / 1TB", priced: false, href: "/store/phone-1tb-x1" },
];

function renderBox(locale: "en" | "ur" = "en") {
  return render(
    <NextIntlClientProvider locale={locale} messages={locale === "en" ? enMessages : urMessages}>
      <StorePurchase
        item={{ id: "daam-1", name: "Phone X", price: 150000, image: null, href: "/store/x" }}
        available
        comingSoon={false}
        priceUnknown={false}
        colors={[
          { name: "Mist Blue", hex: "#9FB8D0" },
          { name: "Black", hex: null },
        ]}
        variants={variants}
      />
    </NextIntlClientProvider>,
  );
}

afterEach(() => {
  cleanup();
  push.mockReset();
  window.localStorage.removeItem(CART_KEY);
});

describe("StorePurchase", () => {
  it("starts on the priced variant and adds the picked colour + variant to the cart", () => {
    renderBox();
    expect(screen.getByText("Rs 150,000")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "8GB / 256GB" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    fireEvent.click(screen.getByRole("button", { name: "Black" }));
    expect(screen.getByRole("button", { name: "Black" })).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(screen.getByRole("button", { name: "Add to cart" }));
    expect(readCart()).toEqual([
      expect.objectContaining({
        id: "daam-1|v:8-256|c:black",
        price: 150000,
        color: "Black",
        variant: "8GB / 256GB",
      }),
    ]);
  });

  it("says the price is coming soon for another variant and turns buying off", () => {
    renderBox();
    fireEvent.click(screen.getByRole("button", { name: /8GB \/ 512GB/ }));
    expect(screen.queryByText("Rs 150,000")).not.toBeInTheDocument();
    expect(screen.getByText("Price for this variant coming soon")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Add to cart" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Buy now" })).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "8GB / 256GB" }));
    expect(screen.getByRole("button", { name: "Add to cart" })).toBeEnabled();
  });

  it("links a variant that is its own listing", () => {
    renderBox();
    expect(screen.getByRole("link", { name: "12GB / 1TB: opens its own page" })).toHaveAttribute(
      "href",
      "/store/phone-1tb-x1",
    );
  });

  it("renders in Urdu with the sizes kept left-to-right", () => {
    renderBox("ur");
    expect(screen.getByText("رنگ")).toBeInTheDocument();
    const pill = screen.getByRole("button", { name: "8GB / 256GB" });
    expect(pill.querySelector("bdi")).toHaveAttribute("dir", "ltr");
  });
});
