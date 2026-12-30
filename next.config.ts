import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./lib/i18n/request.ts");

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    // Muse's transparent 3D phone renders for the landing page (2400px PNGs) are resized and
    // served as AVIF/WebP by Next.js; the lossless catalog photos keep their own loader.
    remotePatterns: [
      new URL("https://daam-photos.qzm-daam.workers.dev/landing-3d/**"),
      new URL("https://daam-photos.qzm-daam.workers.dev/phones/new2026/**"),
      // Background-free card cut-outs (`<name>.cut.webp`, lib/store/card-image.ts). Laptop, PC
      // and case cut-outs are already covered by their folders below.
      new URL("https://daam-photos.qzm-daam.workers.dev/phones/**/*.cut.webp"),
      new URL("https://daam-photos.qzm-daam.workers.dev/laptops/**"),
      new URL("https://daam-photos.qzm-daam.workers.dev/pc/**"),
      new URL("https://daam-photos.qzm-daam.workers.dev/cases/**"),
      // Store home motion: hero/tile phone cut-outs (store/motion/) and "why Daam" pictures (store/why/).
      new URL("https://daam-photos.qzm-daam.workers.dev/store/**"),
    ],
    formats: ["image/avif", "image/webp"],
  },
  experimental: {
    // Sell wizard photo upload: one re-encoded photo (≤2.5 MB) per Server Action request.
    serverActions: { bodySizeLimit: "3mb" },
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default withNextIntl(nextConfig);
