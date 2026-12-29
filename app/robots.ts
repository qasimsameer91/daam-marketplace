import type { MetadataRoute } from "next";
import { buildRobots } from "@/lib/seo/robots";

/** /robots.txt */
export default function robots(): MetadataRoute.Robots {
  return buildRobots();
}
