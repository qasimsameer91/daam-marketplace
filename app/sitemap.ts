import type { MetadataRoute } from "next";
import { buildSitemap } from "@/lib/seo/sitemap";

/** /sitemap.xml: every public page in English and Urdu with hreflang alternates. */
export default function sitemap(): MetadataRoute.Sitemap {
  return buildSitemap();
}
