import { cleanup, render, waitFor } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { afterEach, describe, expect, it } from "vitest";
import { HERO_MOBILE_COUNT, HERO_PHONES } from "@/lib/landing/store-motion";
import { StoreMotionHero } from "./store-motion-hero";
import { StoreMotionTile } from "./store-motion-tile";

afterEach(cleanup);

describe("StoreMotionHero", () => {
  it("puts the phones in two columns, start side first, as decorative pictures", () => {
    const { container } = render(
      <NextIntlClientProvider locale="en" messages={{}}>
        <StoreMotionHero />
      </NextIntlClientProvider>,
    );
    const layer = container.querySelector<HTMLElement>(".sm-hero-phones");
    expect(layer).toHaveAttribute("aria-hidden", "true");
    expect(layer?.style.getPropertyValue("--sm-rows")).toBe("4");
    expect(layer?.style.getPropertyValue("--sm-rows-mobile")).toBe("3");
    const start = container.querySelectorAll('.sm-col[data-side="start"] .sm-ph');
    const end = container.querySelectorAll('.sm-col[data-side="end"] .sm-ph');
    expect(start).toHaveLength(Math.ceil(HERO_PHONES.length / 2));
    expect(end).toHaveLength(Math.floor(HERO_PHONES.length / 2));
    expect([...start].map((el) => el.getAttribute("data-slot"))).toEqual(["1", "3", "5", "7"]);
    // Slots past the mobile count are desktop-only, and their pictures load only on a wide
    // screen (jsdom has no matchMedia, so none here).
    const desktopOnly = container.querySelectorAll(".sm-ph[data-desktop-only]");
    expect(desktopOnly).toHaveLength(HERO_PHONES.length - HERO_MOBILE_COUNT);
    for (const ph of desktopOnly) expect(ph.querySelector("img")).toBeNull();
    expect(container.querySelectorAll("img")).toHaveLength(HERO_MOBILE_COUNT);
    // Phones lie on their side, camera end towards the copy: left column turned clockwise.
    const firstStart = decodeURIComponent(
      start[0]?.querySelector("img")?.getAttribute("src") ?? "",
    );
    expect(firstStart).toContain("/motion/lying-cw/");
    const firstEnd = decodeURIComponent(end[0]?.querySelector("img")?.getAttribute("src") ?? "");
    expect(firstEnd).toContain("/motion/lying-ccw/");
    for (const img of container.querySelectorAll("img")) {
      expect(img).toHaveAttribute("alt", "");
      expect(img.getAttribute("src")).toMatch(/lying-c?cw/);
    }
  });

  it("leaves the phones in place when scroll motion can't run (no --sm-p is set)", () => {
    const { container } = render(
      <NextIntlClientProvider locale="en" messages={{}}>
        <StoreMotionHero />
      </NextIntlClientProvider>,
    );
    for (const ph of container.querySelectorAll<HTMLElement>(".sm-ph")) {
      expect(ph.style.getPropertyValue("--sm-p")).toBe("");
    }
  });
});

describe("StoreMotionTile", () => {
  it("shows the iPhone 17 Pro Max and Galaxy S25 Ultra in Best prices once near", async () => {
    const { container } = render(<StoreMotionTile kind="budget" />);
    const art = container.querySelector(".sm-tile-art");
    expect(art).toHaveAttribute("data-kind", "budget");
    expect(art).toHaveAttribute("aria-hidden", "true");
    // jsdom has no IntersectionObserver, so the pictures load straight away.
    await waitFor(() => expect(container.querySelectorAll("img")).toHaveLength(2));
    const srcs = [...container.querySelectorAll("img")].map((img) => img.getAttribute("src"));
    expect(srcs[0]).toContain("B01-iphone-17-pro-max");
    expect(srcs[1]).toContain("B02-samsung-galaxy-s25-ultra");
  });

  it("shows one big upright screen in Which phone?", async () => {
    const { container } = render(<StoreMotionTile kind="finder" />);
    await waitFor(() => expect(container.querySelectorAll("img")).toHaveLength(1));
    expect(container.querySelector("img")?.getAttribute("src")).toContain("straight");
    expect(container.querySelectorAll(".sm-tp")).toHaveLength(1);
  });
});
