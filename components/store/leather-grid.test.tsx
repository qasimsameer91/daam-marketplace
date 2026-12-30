import { cleanup, render, screen, within } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { afterEach, describe, expect, it, vi } from "vitest";
import enMessages from "@/messages/en.json";
import { buildFacetGroups } from "@/lib/store/section-filters";
import { LeatherGrid, type LeatherGridItem } from "./leather-grid";

const search = vi.hoisted(() => ({ value: "" }));
vi.mock("next/navigation", () => ({
  useSearchParams: () => new URLSearchParams(search.value),
}));
vi.mock("sonner", () => ({ toast: Object.assign(vi.fn(), { success: vi.fn() }) }));
vi.mock("@/hooks/use-card-motion", () => ({ useCardMotion: () => ({}) }));
vi.mock("@/lib/i18n/navigation", () => ({
  Link: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
  useRouter: () => ({ push: vi.fn() }),
}));

const item = (
  slug: string,
  style: "flip" | "back",
  prices: Record<string, number>,
): LeatherGridItem => ({
  id: `leather-${slug}`,
  slug,
  style,
  href: `/store/cases/leather/${slug}`,
  name: slug,
  price: Math.min(...Object.values(prices)),
  priceLabel: "From",
  available: true,
  comingSoon: false,
  image: null,
  specs: [],
  facets: {
    model: Object.keys(prices),
    style: [style],
    tier: [...new Set(Object.values(prices).map(String))],
  },
  prices,
});

const items = [
  item("flip-a", "flip", { "iphone-16": 3500, "galaxy-s24-ultra": 3000 }),
  item("back-b", "back", { "galaxy-s24-ultra": 2500 }),
];
const groups = buildFacetGroups(items, ["model", "style", "tier"]);

function renderGrid() {
  return render(
    <NextIntlClientProvider locale="en" messages={enMessages}>
      <LeatherGrid
        items={items}
        groups={groups}
        modelGroups={[
          { brand: "apple", models: [{ key: "iphone-16", model: "iPhone 16" }] },
          {
            brand: "samsung",
            models: [{ key: "galaxy-s24-ultra", model: "Galaxy S24 Ultra" }],
          },
        ]}
        title="Every leather case"
      />
    </NextIntlClientProvider>,
  );
}

afterEach(() => {
  cleanup();
  search.value = "";
});

describe("LeatherGrid", () => {
  it("shows every case without a phone picked", () => {
    renderGrid();
    expect(screen.getAllByRole("article")).toHaveLength(2);
    expect(screen.getByText("(2 cases)")).toBeInTheDocument();
  });

  it("shows only cases for the picked phone, at that phone's price", () => {
    search.value = "model=iphone-16";
    renderGrid();
    const cards = screen.getAllByRole("article");
    expect(cards).toHaveLength(1);
    expect(within(cards[0]!).getByText("Rs 3,500")).toBeInTheDocument();
    expect(within(cards[0]!).getByRole("link", { name: "flip-a" })).toHaveAttribute(
      "href",
      "/store/cases/leather/flip-a?model=iphone-16",
    );
  });

  it("says so when nothing matches", () => {
    search.value = "model=iphone-16&style=back";
    renderGrid();
    expect(screen.queryAllByRole("article")).toHaveLength(0);
    expect(screen.getByRole("status")).toHaveTextContent("No leather case matches");
  });
});
