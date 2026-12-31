import type { MetadataRoute } from "next";
import { locales } from "@/lib/i18n/routing";
import { siteUrl } from "@/lib/site";

/** Account, admin, cart and internal pages: nothing a buyer should land on from search. */
const PRIVATE_PATHS = [
  "/admin",
  "/admin-login",
  "/dashboard",
  "/messages",
  "/notifications",
  "/sell",
  "/login",
  "/signup",
  "/dev",
  "/store/cart",
  "/store/checkout",
  "/store/compare",
] as const;

/**
 * robots.txt. Only the production deployment may be crawled (Vercel previews say
 * `VERCEL_ENV=preview`); it points crawlers at the sitemap.
 */
export function buildRobots(
  env: string | undefined = process.env.VERCEL_ENV,
): MetadataRoute.Robots {
  const sitemap = `${siteUrl()}/sitemap.xml`;
  if (env !== undefined && env !== "production") {
    return { rules: { userAgent: "*", disallow: "/" }, sitemap };
  }
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/api/",
        ...PRIVATE_PATHS,
        ...locales.flatMap((l) => PRIVATE_PATHS.map((p) => `/${l}${p}`)),
      ],
    },
    sitemap,
  };
}
