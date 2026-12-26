// @vitest-environment node
import sharp from "sharp";
import { describe, expect, it } from "vitest";
import { MAX_LISTING_PHOTO_BYTES, encodeListingPhoto } from "./listing-photo";

async function jpegWithGps(width = 2400, height = 1800) {
  return sharp({ create: { width, height, channels: 3, background: { r: 40, g: 120, b: 90 } } })
    .jpeg()
    .withExif({ IFD0: { Make: "TestPhone", Model: "X1" }, IFD3: { GPSLatitudeRef: "N" } })
    .toBuffer();
}

describe("encodeListingPhoto", () => {
  it("re-encodes to WebP within 1600px and drops EXIF/GPS", async () => {
    const input = await jpegWithGps();
    expect((await sharp(input).metadata()).exif).toBeDefined();
    const out = await encodeListingPhoto(new Uint8Array(input));
    expect(out.width).toBe(1600);
    expect(out.height).toBe(1200);
    const meta = await sharp(out.bytes).metadata();
    expect(meta.format).toBe("webp");
    expect(meta.exif).toBeUndefined();
    expect(out.bytes.toString("latin1")).not.toContain("TestPhone");
  });

  it("refuses non-images, tiny images and oversized uploads", async () => {
    await expect(encodeListingPhoto(new TextEncoder().encode("not a photo"))).rejects.toMatchObject(
      { code: "photo_invalid" },
    );
    await expect(encodeListingPhoto(new Uint8Array())).rejects.toMatchObject({
      code: "photo_invalid",
    });
    const tiny = await sharp({
      create: { width: 50, height: 50, channels: 3, background: "#000" },
    })
      .png()
      .toBuffer();
    await expect(encodeListingPhoto(new Uint8Array(tiny))).rejects.toMatchObject({
      code: "photo_invalid",
    });
    await expect(
      encodeListingPhoto(new Uint8Array(MAX_LISTING_PHOTO_BYTES + 1)),
    ).rejects.toMatchObject({ code: "photo_too_large" });
  });
});
