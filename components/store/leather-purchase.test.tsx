import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { afterEach, describe, expect, it, vi } from "vitest";
import enMessages from "@/messages/en.json";
import urMessages from "@/messages/ur.json";
import { CART_KEY, readCart } from "@/lib/store/cart";
import { leatherModelGroups } from "@/lib/store/leather-cases";
import { LeatherPurchase, type LeatherPurchaseFit } from "./leather-purchase";

const search = vi.hoisted(() => ({ value: "" }));
vi.mock("next/navigation", () => ({
  useSearchParams: () => new URLSearchParams(search.value),
}));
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
  useRouter: () => ({ push: vi.fn() }),
}));

const fits: LeatherPurchaseFit[] = [
  {
    key: "iphone-16-pro-max",
    model: "iPhone 16 Pro Max",
    colours: ["Black", "Brown"],
    price: 3500,
    available: true,
    phoneHref: "/store/apple-iphone-16-pro-max-box-x1",
  },
  {
    key: "galaxy-s24-ultra",
    model: "Galaxy S24 Ultra",
    colours: ["Rose Gold"],
    price: 3000,
    available: true,
    phoneHref: null,
  },
];
const groups = leatherModelGroups(
  fits.map((f) => ({ ...f, brand: f.key.startsWith("iphone") ? "apple" : "samsung" })),
);

function renderBox(locale: "en" | "ur" = "en") {
  return render(
    <NextIntlClientProvider locale={locale} messages={locale === "en" ? enMessages : urMessages}>
      <LeatherPurchase
        slug="caseme-retro"
        name="CaseMe Retro Flip Wallet"
        href="/store/cases/leather/caseme-retro"
        image={null}
        fits={fits}
        modelGroups={groups}
        priceFrom={3000}
      />
    </NextIntlClientProvider>,
  );
}

afterEach(() => {
  cleanup();
  search.value = "";
  window.localStorage.removeItem(CART_KEY);
});

describe("LeatherPurchase", () => {
  it("can't be bought until a phone and colour are picked", () => {
    renderBox();
    expect(screen.getByText("From Rs 3,000")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Add to cart/ })).toBeDisabled();
    expect(screen.getByRole("status")).toHaveTextContent("Choose your phone");

    fireEvent.change(screen.getByRole("combobox"), { target: { value: "iphone-16-pro-max" } });
    expect(screen.getByText("Rs 3,500")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Add to cart/ })).toBeDisabled();
    expect(screen.getByRole("link", { name: /See the iPhone 16 Pro Max/ })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Brown" }));
    fireEvent.click(screen.getByRole("button", { name: /Add to cart/ }));
    expect(readCart()).toEqual([
      expect.objectContaining({
        id: "leather-caseme-retro|m:iphone-16-pro-max|c:brown",
        price: 3500,
        variant: "iPhone 16 Pro Max",
        color: "Brown",
        href: "/store/cases/leather/caseme-retro?model=iphone-16-pro-max",
        qty: 1,
      }),
    ]);
  });

  it("opens on the phone from the link and picks a lone colour by itself", () => {
    search.value = "model=galaxy-s24-ultra";
    renderBox();
    expect(screen.getByText("Rs 3,000")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Add to cart/ }));
    expect(readCart()[0]?.id).toBe("leather-caseme-retro|m:galaxy-s24-ultra|c:rose-gold");
  });

  it("ignores an unknown phone in the link", () => {
    search.value = "model=nokia-3310";
    renderBox();
    expect(screen.getByText("From Rs 3,000")).toBeInTheDocument();
  });

  it("renders in Urdu", () => {
    renderBox("ur");
    expect(screen.getByRole("combobox")).toHaveDisplayValue("اپنا فون چنیں");
  });
});
