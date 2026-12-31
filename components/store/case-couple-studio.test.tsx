import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import enMessages from "@/messages/en.json";
import urMessages from "@/messages/ur.json";
import { CART_KEY, writeCart } from "@/lib/store/cart";
import type { CaseShape } from "@/lib/store/case-shape";
import type { CaseModel } from "./case-studio";
import { CaseStudioModes } from "./case-studio-modes";
import { StoreCartView } from "./store-cart-view";

vi.mock("@/lib/store/bg-removal-runtime", () => ({ removeBackground: vi.fn() }));
vi.mock("@/components/daam/catalog-image", () => ({ CatalogImage: () => null }));
vi.mock("sonner", () => ({ toast: vi.fn() }));
vi.mock("@/lib/i18n/navigation", () => ({
  Link: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
}));

const shape: CaseShape = {
  width: 75,
  height: 160,
  fromSpecs: true,
  camera: { x: 0.06, y: 0.03, w: 0.42, h: 0.2, lenses: 3 },
};
const models: CaseModel[] = [
  { slug: "iphone-15", name: "iPhone 15", brand: "apple", shape, template: null },
  {
    slug: "galaxy-s24",
    name: "Galaxy S24",
    brand: "samsung",
    shape: { ...shape, width: 70.6, height: 147 },
    template: null,
  },
];

function setup(locale: "en" | "ur" = "en", mode: "single" | "couple" = "single") {
  return render(
    <NextIntlClientProvider locale={locale} messages={locale === "en" ? enMessages : urMessages}>
      <CaseStudioModes models={models} initialMode={mode} />
    </NextIntlClientProvider>,
  );
}

beforeEach(() => {
  window.history.replaceState(null, "", "/en/store/cases");
});

afterEach(() => {
  cleanup();
  window.localStorage.removeItem(CART_KEY);
});

describe("CaseStudioModes", () => {
  it("switches between the single and the couple studio and keeps it in the address", () => {
    setup();
    const single = screen.getByRole("radio", { name: "Single case" });
    const couple = screen.getByRole("radio", { name: "Couple set" });
    expect(single).toHaveAttribute("aria-checked", "true");
    fireEvent.click(couple);
    expect(couple).toHaveAttribute("aria-checked", "true");
    expect(new URL(window.location.href).searchParams.get("mode")).toBe("couple");
    expect(screen.getByRole("heading", { name: "Your two phones" })).toBeInTheDocument();
    fireEvent.click(single);
    expect(new URL(window.location.href).searchParams.get("mode")).toBeNull();
    expect(screen.queryByRole("heading", { name: "Your two phones" })).toBeNull();
  });

  it("shows both cases side by side with an Apart / Together switch", () => {
    setup("en", "couple");
    const stage = screen.getByRole("group", { name: "Couple cases: iPhone 15 and Galaxy S24" });
    expect(within(stage).getByRole("img", { name: "Left phone: iPhone 15" })).toBeInTheDocument();
    expect(within(stage).getByRole("img", { name: "Right phone: Galaxy S24" })).toBeInTheDocument();
    // The picture's left half is the left phone, in Urdu too.
    expect(stage).toHaveAttribute("dir", "ltr");
    const together = screen.getByRole("radio", { name: "Together" });
    const apart = screen.getByRole("radio", { name: "Apart" });
    expect(together).toHaveAttribute("aria-checked", "true");
    const leftCase = within(stage).getByRole("img", { name: "Left phone: iPhone 15" });
    expect(leftCase.style.transform).toMatch(/^translateX\(0(px)?\)$/);
    fireEvent.click(apart);
    expect(apart).toHaveAttribute("aria-checked", "true");
    expect(leftCase.style.transform).toMatch(/^translateX\(-/);
  });

  it("fades instead of sliding under reduced motion", () => {
    const before = window.matchMedia;
    window.matchMedia = ((q: string) =>
      ({
        matches: q.includes("reduce"),
        media: q,
      }) as unknown as MediaQueryList) as typeof window.matchMedia;
    vi.useFakeTimers();
    try {
      setup("en", "couple");
      const stage = screen.getByRole("group", { name: /Couple cases/ });
      fireEvent.click(screen.getByRole("radio", { name: "Apart" }));
      expect(stage.className).toContain("opacity-0");
      act(() => {
        vi.advanceTimersByTime(130);
      });
      expect(stage.className).toContain("opacity-100");
      expect(screen.getByRole("radio", { name: "Apart" })).toHaveAttribute("aria-checked", "true");
    } finally {
      window.matchMedia = before;
      vi.useRealTimers();
    }
  });

  it("picks each phone on its own", () => {
    setup("en", "couple");
    fireEvent.change(screen.getByRole("searchbox", { name: "Search the Right phone" }), {
      target: { value: "iphone" },
    });
    fireEvent.click(screen.getByRole("button", { name: "iPhone 15" }));
    expect(new URL(window.location.href).searchParams.get("right")).toBe("iphone-15");
    expect(screen.getByText("Couple set: iPhone 15 + iPhone 15")).toBeInTheDocument();
  });

  it("uses one material for both by default, or one per case", () => {
    setup("en", "couple");
    expect(screen.getAllByRole("radiogroup", { name: /^(Case material|.* case)$/ })).toHaveLength(
      1,
    );
    // Materials without photo printing (leather, carbon, wood) are not offered.
    expect(screen.queryByRole("radio", { name: /leather/i })).toBeNull();
    fireEvent.click(screen.getByRole("checkbox", { name: "Same material for both cases" }));
    expect(screen.getByRole("radiogroup", { name: "Left phone case" })).toBeInTheDocument();
    expect(screen.getByRole("radiogroup", { name: "Right phone case" })).toBeInTheDocument();
  });

  it("hides the ready designs row while the list is empty", () => {
    setup("en", "couple");
    expect(screen.queryByText("Ready couple designs")).toBeNull();
    expect(screen.getByText("Add a photo")).toBeInTheDocument();
  });

  it("keeps ordering off until custom case prices are set (no invented price)", () => {
    setup("en", "couple");
    expect(screen.getByRole("button", { name: "Add pair to cart" })).toBeDisabled();
    expect(
      screen.getByText("Orders open as soon as custom case prices are set."),
    ).toBeInTheDocument();
  });

  it("renders in Urdu", () => {
    setup("ur", "couple");
    expect(screen.getByRole("radio", { name: "کپل سیٹ" })).toHaveAttribute("aria-checked", "true");
    expect(screen.getByText("کپل سیٹ: iPhone 15 + Galaxy S24")).toBeInTheDocument();
  });
});

describe("couple set in the cart", () => {
  it("shows one line named after both phones, with both materials", async () => {
    writeCart([
      {
        id: "case-pair:iphone-15.glossy-hard+galaxy-s24.matte-hard:x1",
        name: "Couple set: iPhone 15 + Galaxy S24",
        price: 3000,
        image: null,
        href: "/store/cases?mode=couple",
        qty: 1,
        pair: {
          left: { model: "iphone-15", modelName: "iPhone 15", material: "glossy-hard" },
          right: { model: "galaxy-s24", modelName: "Galaxy S24", material: "matte-hard" },
          design: "upload",
        },
      },
    ]);
    render(
      <NextIntlClientProvider locale="en" messages={enMessages}>
        <StoreCartView />
      </NextIntlClientProvider>,
    );
    expect(
      await screen.findByRole("link", { name: "Couple set: iPhone 15 + Galaxy S24" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Glossy hard case · Matte hard case")).toBeInTheDocument();
    expect(screen.queryByText("Box packed · Brand new")).toBeNull();
  });
});
