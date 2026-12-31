import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./lib/i18n/request.ts");

const nextConfig: NextConfig = {
  cacheComponents: true,
  // Pakfon is the canonical host: the old Vercel alias and www 308 to pakfon.com
  // so Google indexes one copy of the site, not duplicates.
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "daam-marketplace.vercel.app" }],
        destination: "https://pakfon.com/:path*",
        permanent: true,
      },
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.pakfon.com" }],
        destination: "https://pakfon.com/:path*",
        permanent: true,
      },
    ];
  },
  async headers() {
    return [
      {
        source: "/campaigns/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=86400, stale-while-revalidate=604800",
          },
        ],
      },
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=(self)",
          },
        ],
      },
    ];
  },
  partialPrefetching: true,
  images: {
    // Muse's transparent 3D phone renders for the landing page (2400px PNGs) are resized and
    // served as AVIF/WebP by Next.js; the lossless catalog photos keep their own loader.
    remotePatterns: [
      new URL("https://daam-photos.qzm-daam.workers.dev/landing-3d/**"),
      new URL("https://daam-photos.qzm-daam.workers.dev/phones/new2026/**"),
      new URL("https://daam-photos.qzm-daam.workers.dev/laptops/**"),
      new URL("https://daam-photos.qzm-daam.workers.dev/pc/**"),
      new URL("https://daam-photos.qzm-daam.workers.dev/cases/**"),
    ],
    formats: ["image/avif", "image/webp"],
    minimumCacheTTL: 31536000,
    // No full-bleed 4K slot exists; dropping 3840 stops w=3840 fallbacks.
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048],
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
