import { cleanup, render } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { afterEach, describe, expect, it, vi } from "vitest";
import enMessages from "@/messages/en.json";
import { StoreProductCard, type StoreCardItem } from "./store-product-card";

vi.mock("@/lib/i18n/navigation", () => ({
  Link: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
}));

const BASE = "https://daam-photos.qzm-daam.workers.dev/laptops/acer/x/";
const item = (image: string): StoreCardItem => ({
  id: "laptop-x",
  href: "/store/laptops/x",
  name: "Acer X",
  price: 100000,
  priceLabel: "Rs 100,000",
  available: true,
  comingSoon: false,
  image,
  image2: `${BASE}02-side.png`,
});

function renderCard(image: string) {
  return render(
    <NextIntlClientProvider locale="en" messages={enMessages}>
      <StoreProductCard
        item={item(image)}
        index={0}
        inCart={false}
        onAdd={vi.fn()}
        onBuy={vi.fn()}
      />
    </NextIntlClientProvider>,
  );
}

afterEach(cleanup);

describe("StoreProductCard photo", () => {
  it("shows a cut-out on white, uncropped, and keeps the original second photo for hover", () => {
    const { container } = renderCard(`${BASE}01-hero.cut.webp`);
    const box = container.querySelector("[data-signature-image]");
    const [main, alt] = Array.from(box?.querySelectorAll("img") ?? []);
    expect(main?.className).toContain("store-photo");
    expect(main?.className).toContain("object-contain");
    expect(box?.querySelector("[data-cutout-surface]")).not.toBeNull();
    expect(alt?.className).toBe("store-photo-alt object-cover");
    expect(alt?.hasAttribute("data-cutout")).toBe(false);
    expect(decodeURIComponent(alt?.getAttribute("src") ?? "")).toContain("02-side.w1200.webp");
  });

  it("looks exactly as before without a cut-out", () => {
    const { container } = renderCard(`${BASE}01-hero.png`);
    const box = container.querySelector("[data-signature-image]");
    const [main] = Array.from(box?.querySelectorAll("img") ?? []);
    expect(main?.className).toBe("store-photo object-cover");
    expect(box?.querySelector("[data-cutout-surface]")).toBeNull();
    expect(box?.className).toContain("bg-sand");
  });
});
