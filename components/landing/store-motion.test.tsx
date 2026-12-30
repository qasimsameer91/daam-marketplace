import { cleanup, fireEvent, render, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { HERO_MOBILE_SLOTS, HERO_PHONES } from "@/lib/landing/store-motion";
import { StoreMotionHero } from "./store-motion-hero";
import { StoreMotionTile } from "./store-motion-tile";

afterEach(cleanup);

describe("StoreMotionHero", () => {
  it("renders the eight hero phones as decorative pictures, marking desktop-only slots", () => {
    const { container } = render(<StoreMotionHero />);
    const layer = container.querySelector(".sm-hero-phones");
    expect(layer).toHaveAttribute("aria-hidden", "true");
    const slots = container.querySelectorAll(".sm-ph");
    expect(slots).toHaveLength(HERO_PHONES.length);
    slots.forEach((slot, i) => {
      expect(slot.hasAttribute("data-desktop-only")).toBe(!HERO_MOBILE_SLOTS.includes(i));
      expect(slot.querySelector("img")).toHaveAttribute("alt", "");
    });
  });

  it("lets a phone glide in only once its picture has loaded", async () => {
    const { container } = render(<StoreMotionHero />);
    const first = container.querySelector(".sm-ph-1 .sm-ph-in");
    const second = container.querySelector(".sm-ph-2 .sm-ph-in");
    expect(first).not.toHaveAttribute("data-in");
    fireEvent.load(container.querySelector(".sm-ph-1 img") as HTMLImageElement);
    await waitFor(() => expect(first).toHaveAttribute("data-in"));
    expect(second).not.toHaveAttribute("data-in");
  });
});

describe("StoreMotionTile", () => {
  it("shows the iPhone 17 Pro Max and Galaxy S25 Ultra in Best prices", () => {
    const { container } = render(<StoreMotionTile kind="budget" />);
    const art = container.querySelector(".sm-tile-art");
    expect(art).toHaveAttribute("data-kind", "budget");
    expect(art).toHaveAttribute("aria-hidden", "true");
    const srcs = [...container.querySelectorAll("img")].map((img) => img.getAttribute("src"));
    expect(srcs).toHaveLength(2);
    expect(srcs[0]).toContain("B01-iphone-17-pro-max");
    expect(srcs[1]).toContain("B02-samsung-galaxy-s25-ultra");
  });

  it("shows one Motorola in Which phone?, in place when motion can't run here", () => {
    const { container } = render(<StoreMotionTile kind="finder" />);
    const imgs = container.querySelectorAll("img");
    expect(imgs).toHaveLength(1);
    expect(imgs[0]?.getAttribute("src")).toContain("C01-motorola-edge-60-pro");
    // jsdom has no matchMedia: the tile is never armed (hidden), so the phone shows in place.
    expect(container.querySelector(".sm-tile-art")).not.toHaveAttribute("data-fallback");
  });
});
