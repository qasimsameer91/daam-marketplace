import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { defaultOgImage, defaultShareImages, OG_IMAGE, pageMetadata } from "@/lib/seo/metadata";
import { siteUrl } from "@/lib/site";

type OgImage = { url: string; width?: number; height?: number; alt?: string };

function ogImages(meta: ReturnType<typeof pageMetadata>): OgImage[] {
  const images = meta.openGraph?.images;
  return (Array.isArray(images) ? images : [images]) as OgImage[];
}

describe("default og:image", () => {
  it("is public/og-image.png, a 1200x630 PNG", () => {
    const file = readFileSync(path.join(process.cwd(), "public", OG_IMAGE.path));
    // PNG signature, then the IHDR chunk: width and height are big-endian at bytes 16 and 20.
    expect(file.subarray(1, 4).toString("ascii")).toBe("PNG");
    expect(file.readUInt32BE(16)).toBe(1200);
    expect(file.readUInt32BE(20)).toBe(630);
  });

  it("is an absolute URL on the site origin with size and alt", () => {
    expect(defaultOgImage()).toEqual({
      url: `${siteUrl()}/og-image.png`,
      width: 1200,
      height: 630,
      alt: "Pakfon: Sahi phone. Sahi daam.",
    });
  });

  it("root share metadata has og:image and a large Twitter card", () => {
    const share = defaultShareImages();
    expect(share.openGraph?.images).toEqual([defaultOgImage()]);
    expect(share.twitter).toMatchObject({
      card: "summary_large_image",
      images: [{ url: `${siteUrl()}/og-image.png` }],
    });
  });
});

describe("pageMetadata share images", () => {
  it("falls back to the default og:image when the page has no picture", () => {
    const meta = pageMetadata({ locale: "en", path: "/store", title: "Store | Pakfon" });
    expect(ogImages(meta)).toEqual([defaultOgImage()]);
    expect(meta.twitter).toMatchObject({
      card: "summary_large_image",
      images: [{ url: `${siteUrl()}/og-image.png`, alt: OG_IMAGE.alt }],
    });
  });

  it("uses the page's own picture when it has one", () => {
    const image = "https://example.test/phone.png";
    const meta = pageMetadata({ locale: "ur", path: "/store/x", title: "X", image });
    expect(ogImages(meta)).toEqual([{ url: image, alt: "X" }]);
    expect(meta.twitter).toMatchObject({ card: "summary_large_image", images: [image] });
  });
});
