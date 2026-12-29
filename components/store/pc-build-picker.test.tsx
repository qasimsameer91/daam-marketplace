import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { afterEach, describe, expect, it, vi } from "vitest";
import enMessages from "@/messages/en.json";
import urMessages from "@/messages/ur.json";
import { CART_KEY, readCart } from "@/lib/store/cart";
import { PcBuildCart } from "./pc-build-cart";
import { PcBuildPicker, type PickerSlot } from "./pc-build-picker";

const replace = vi.hoisted(() => vi.fn());
vi.mock("sonner", () => ({ toast: { success: vi.fn() } }));
vi.mock("@/lib/i18n/navigation", () => ({
  Link: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
  useRouter: () => ({ replace, push: vi.fn() }),
}));

const slots: PickerSlot[] = [
  {
    slot: "cpu",
    optional: false,
    options: [
      { slug: "cpu-a", name: "CPU A", price: 40000, fits: true },
      { slug: "cpu-b", name: "CPU B", price: 60000, fits: false },
    ],
    selected: {
      slug: "cpu-a",
      name: "CPU A",
      price: 40000,
      href: "/store/pc/cpu-a",
      specs: ["6C/12T", "AM5"],
      image: null,
    },
  },
  { slot: "gpu", optional: true, options: [], selected: null },
];

function wrap(node: React.ReactNode, locale: "en" | "ur" = "en") {
  return render(
    <NextIntlClientProvider locale={locale} messages={locale === "en" ? enMessages : urMessages}>
      {node}
    </NextIntlClientProvider>,
  );
}

afterEach(() => {
  cleanup();
  window.localStorage.clear();
  replace.mockClear();
});

describe("PcBuildPicker", () => {
  it("marks clashing options in words and writes the choice to the URL", () => {
    wrap(<PcBuildPicker slots={slots} />);
    expect(screen.getByRole("option", { name: /CPU B .*doesn't fit/ })).toBeTruthy();
    expect(screen.getByText("None in stock right now.")).toBeTruthy();
    expect(screen.getByRole("link", { name: /View part/ }).getAttribute("href")).toBe(
      "/store/pc/cpu-a",
    );
    fireEvent.change(screen.getByLabelText(/Processor/), { target: { value: "cpu-b" } });
    expect(replace).toHaveBeenCalledWith(expect.stringContaining("cpu=cpu-b"), { scroll: false });
    expect(replace.mock.calls[0]![0]).toContain("mode=pick");
  });
  it("renders in Urdu", () => {
    wrap(<PcBuildPicker slots={slots} />, "ur");
    expect(screen.getByText("پروسیسر (CPU)")).toBeTruthy();
  });
});

describe("PcBuildCart", () => {
  it("adds every part as its own pc- cart line", () => {
    wrap(
      <PcBuildCart
        lines={[
          { id: "pc-cpu-a", name: "CPU A", price: 40000, href: "/store/pc/cpu-a" },
          { id: "pc-ram-a", name: "RAM A", price: 30000, href: "/store/pc/ram-a" },
        ]}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: /Add whole build to cart/ }));
    expect(window.localStorage.getItem(CART_KEY)).toBeTruthy();
    expect(readCart().map((i) => i.id)).toEqual(["pc-cpu-a", "pc-ram-a"]);
    expect(screen.getByRole("link", { name: "Go to cart" })).toBeTruthy();
  });
});
