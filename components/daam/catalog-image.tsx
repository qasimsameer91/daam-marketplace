"use client";

import Image, { type ImageProps } from "next/image";
import { catalogPhotoUrl, isCatalogPhoto, isR2Png, r2PngWebp } from "@/lib/catalog/catalog-photo";
import { isCutout } from "@/lib/store/cutout";

/**
 * next/image for phone photos. Studio catalog photos load the lossless copy that fits the slot
 * (480px on cards, 960px in galleries, the 1600px original full-screen); other images keep
 * Next.js' own optimiser.
 */
export function CatalogImage(props: ImageProps) {
  const { src, alt, unoptimized, ...rest } = props;
  // Sellers' photos (Supabase public bucket) are already re-encoded WebP ≤1600px on upload, and
  // the bucket host isn't an optimiser remote pattern: load them as they are.
  if (typeof src === "string" && src.includes("/storage/v1/object/public/listing-images/")) {
    return <Image {...rest} src={src} alt={alt} unoptimized />;
  }
  // Background-free card cut-outs are already small (≤800px WebP, ~20–40 KB with transparency),
  // so they load straight from R2: the Vercel image optimiser quota (402) no longer blocks them.
  if (typeof src === "string" && isCutout(src)) {
    return <Image {...rest} src={src} alt={alt} unoptimized />;
  }
  // Store-home motion and why-buy pictures are pre-sized WebP on R2 (≤1200px, ~10–60 KB).
  if (typeof src === "string" && /\/store\/(motion|why)\/[^?]+\.webp$/.test(src)) {
    return <Image {...rest} src={src} alt={alt} unoptimized />;
  }
  // Studio PNGs (phones, laptops, PC parts) have a pre-made ≤1200px WebP copy next to them on
  // R2 (`<name>.w1200.webp`), loaded straight from R2 so the Vercel optimiser quota can't block it.
  if (typeof src === "string" && isR2Png(src)) {
    return <Image {...rest} src={r2PngWebp(src)} alt={alt} unoptimized />;
  }
  if (typeof src === "string" && isCatalogPhoto(src) && src.startsWith("https://")) {
    return (
      <Image
        {...rest}
        src={src}
        alt={alt}
        loader={({ src: s, width }) => catalogPhotoUrl(s, width)}
      />
    );
  }
  return (
    <Image
      {...rest}
      src={src}
      alt={alt}
      unoptimized={unoptimized ?? (typeof src === "string" && isCatalogPhoto(src))}
    />
  );
}
