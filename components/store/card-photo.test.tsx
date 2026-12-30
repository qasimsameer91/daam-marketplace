import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { CardPhoto } from "./card-photo";

const CUT = "https://daam-photos.qzm-daam.workers.dev/laptops/acer/x/01-hero.cut.webp";
const ORIG = "https://daam-photos.qzm-daam.workers.dev/laptops/acer/x/01-hero.png";

afterEach(cleanup);

describe("CardPhoto", () => {
  it("draws an original photo exactly as before (caller's classes, no white surface)", () => {
    const { container } = render(
      <div className="relative">
        <CardPhoto src={ORIG} alt="Acer" sizes="50vw" className="store-photo object-cover" />
      </div>,
    );
    const img = container.querySelector("img");
    expect(img?.className).toBe("store-photo object-cover");
    expect(img?.hasAttribute("data-cutout")).toBe(false);
    expect(container.querySelector("[data-cutout-surface]")).toBeNull();
  });

  it("shows a cut-out whole and padded on a white surface", () => {
    const { container } = render(
      <div className="relative">
        <CardPhoto src={CUT} alt="Acer" sizes="50vw" className="store-photo object-cover" />
      </div>,
    );
    const img = container.querySelector("img");
    expect(img?.hasAttribute("data-cutout")).toBe(true);
    expect(img?.className).toContain("store-photo");
    expect(img?.className).toContain("object-contain");
    expect(img?.className).not.toContain("object-cover");
    expect(img?.className).toContain("p-[8%]");
    const surface = container.querySelector("[data-cutout-surface]");
    expect(surface?.className).toContain("bg-white");
    expect(surface?.getAttribute("aria-hidden")).toBe("true");
    // The surface sits under the photo.
    expect(surface?.nextElementSibling).toBe(img);
  });
});
