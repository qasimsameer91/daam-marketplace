"use client";

import Image, { type ImageProps } from "next/image";
import { catalogPhotoUrl, isCatalogPhoto } from "@/lib/catalog/catalog-photo";
import { isCutout } from "@/lib/store/cutout";

/**
 * next/image for phone photos. Studio catalog photos load the lossless copy that fits the slot
 * (480px on cards, 960px in galleries, the 1600px original full-screen); other images keep
 * Next.js' own optimiser.
 */
export function CatalogImage(props: ImageProps) {
  const { src, alt, unoptimized, ...rest } = props;
  // Background-free card cut-outs (≤800px WebP with transparency) have no smaller copies either;
  // Next.js resizes them for the slot and keeps the transparency.
  if (typeof src === "string" && isCutout(src)) {
    return <Image {...rest} src={src} alt={alt} />;
  }
  // The 2026 studio PNGs have no pre-made smaller copies, so Next.js' optimiser resizes them.
  if (typeof src === "string" && isCatalogPhoto(src) && src.endsWith(".png")) {
    return <Image {...rest} src={src} alt={alt} />;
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
