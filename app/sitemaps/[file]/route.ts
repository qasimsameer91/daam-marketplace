import { getCatalog } from "@/lib/data/catalog";
import { models as mockModels } from "@/lib/mock/marketplace";
import {
  isSitemapSection,
  modelPages,
  sectionPages,
  SITEMAP_SECTIONS,
  urlsetXml,
  XML_HEADERS,
} from "@/lib/seo/sitemap-xml";

export function generateStaticParams() {
  return SITEMAP_SECTIONS.map((s) => ({ file: `${s}.xml` }));
}

/** /sitemaps/<section>.xml — one section of the sitemap (see /sitemap.xml). */
export async function GET(_request: Request, { params }: RouteContext<"/sitemaps/[file]">) {
  const { file } = await params;
  const section = file.endsWith(".xml") ? file.slice(0, -4) : "";
  if (!isSitemapSection(section)) return new Response("Not found", { status: 404 });
  let models: SitemapModels = [];
  if (section === "models") {
    const catalog = await getCatalog();
    models = modelPages(catalog?.models ?? mockModels);
  }
  return new Response(urlsetXml(sectionPages(section, models)), { headers: XML_HEADERS });
}

type SitemapModels = ReturnType<typeof modelPages>;
