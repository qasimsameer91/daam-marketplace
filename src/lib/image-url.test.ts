import { describe, expect, it } from "vitest";
import { fallbackImageUrl, imageUrl } from "./image-url";

const R2 = "https://daam-photos.qzm-daam.workers.dev/";

describe("imageUrl (same as pakfon.com)", () => {
  it("swaps studio PNGs for their 1200px WebP copy", () => {
    expect(imageUrl(`${R2}landing-3d/market/market-hero.png`)).toBe(`${R2}landing-3d/market/market-hero.w1200.webp`);
    expect(imageUrl(`${R2}pc/cpu/x/01-hero.png`)).toBe(`${R2}pc/cpu/x/01-hero.w1200.webp`);
  });
  it("keeps store motion PNGs as they are", () => {
    expect(imageUrl(`${R2}store/motion/a.png`)).toBe(`${R2}store/motion/a.png`);
  });
  it("picks the lossless copy that fits the slot", () => {
    const src = `${R2}phones/new/infinix/infinix-smart-20/01-hero.webp`;
    expect(imageUrl(src, 300)).toBe(`${R2}phones/w480/new/infinix/infinix-smart-20/01-hero.webp`);
    expect(imageUrl(src, 900)).toBe(`${R2}phones/w960/new/infinix/infinix-smart-20/01-hero.webp`);
    expect(imageUrl(src, 1600)).toBe(src);
  });
  it("loads cut-outs and sellers' photos as they are", () => {
    const cut = `${R2}phones/new/a/b/01-hero.cut.webp`;
    expect(imageUrl(cut)).toBe(cut);
    const seller = "https://x.supabase.co/storage/v1/object/public/listing-images/a.webp";
    expect(imageUrl(seller)).toBe(seller);
    expect(fallbackImageUrl(seller)).toBeNull();
  });
  it("falls back to the original", () => {
    const src = `${R2}landing-3d/galaxy-s24-ultra/front-3q.png`;
    expect(fallbackImageUrl(src)).toBe(src);
  });
});
