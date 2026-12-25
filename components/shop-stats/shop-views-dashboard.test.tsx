import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { afterEach, describe, expect, it, vi } from "vitest";
import messages from "@/messages/en.json";
import type { ShopListingStats, ShopStats } from "@/lib/data/shop-stats";
import { ShopViewsDashboard } from "./shop-views-dashboard";

vi.mock("@/lib/i18n/navigation", () => ({
  Link: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
}));

const flat = { direction: "none" as const, percent: null };
// A: busy last week only; B: steady all month, so B wins on 30 days and A on 7 days.
const daily = (recent: number, older: number) => [
  ...Array.from({ length: 23 }, () => older),
  ...Array.from({ length: 7 }, () => recent),
];
const item = (id: string, title: string, d: number[]): ShopListingStats => ({
  id,
  title,
  variant: "8/256GB",
  href: `/listing/${id}`,
  status: "active",
  daily: d,
  views7: d.slice(-7).reduce((a, b) => a + b, 0),
  views30: d.reduce((a, b) => a + b, 0),
  views: d.reduce((a, b) => a + b, 0),
  trend: flat,
});
const a = item("a", "iPhone 14 Pro", daily(10, 0));
const b = item("b", "Galaxy S23 Ultra", daily(2, 5));
const stats: ShopStats = {
  source: "sample",
  days: Array.from({ length: 30 }, (_, i) => `2026-11-${String(i + 1).padStart(2, "0")}`),
  overall: { daily: a.daily.map((v, i) => v + b.daily[i]!), views7: 84, views30: 199, trend: flat },
  listings: [b, a],
  top: b,
  tips: [
    { key: "photos", count: 2 },
    { key: "reply", count: 0 },
  ],
};

function setup() {
  render(
    <NextIntlClientProvider locale="en" messages={messages}>
      <ShopViewsDashboard stats={stats} />
    </NextIntlClientProvider>,
  );
}

const rowTitles = () =>
  within(screen.getByRole("table"))
    .getAllByRole("rowheader")
    .map((th) => within(th).getByRole("link").textContent);

afterEach(cleanup);

describe("ShopViewsDashboard", () => {
  it("shows the sample note and sorts by the last 7 days by default", () => {
    setup();
    expect(screen.getByText(/numbers below are sample data/i)).toBeTruthy();
    expect(rowTitles()).toEqual(["iPhone 14 Pro", "Galaxy S23 Ultra"]);
    expect(screen.getByRole("button", { name: "7 days" }).getAttribute("aria-pressed")).toBe(
      "true",
    );
    expect(screen.getByText("84")).toBeTruthy();
  });

  it("re-ranks listings and totals for 30 days", () => {
    setup();
    fireEvent.click(screen.getByRole("button", { name: "30 days" }));
    expect(rowTitles()).toEqual(["Galaxy S23 Ultra", "iPhone 14 Pro"]);
    expect(screen.getByText("199")).toBeTruthy();
  });

  it("lists tips with how many listings they fit", () => {
    setup();
    expect(screen.getByText("Fits 2 of your listings")).toBeTruthy();
    expect(screen.getByText(/Reply to buyers fast/)).toBeTruthy();
  });
});
