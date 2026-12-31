import { sitemapIndexXml, XML_HEADERS } from "@/lib/seo/sitemap-xml";

/** /sitemap.xml — the sitemap index; each section is its own file under /sitemaps/. */
export function GET() {
  return new Response(sitemapIndexXml(), { headers: XML_HEADERS });
}
