import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { DaamLanding, type LandingPhone } from "@/components/landing/daam-landing";
import { formatPKR } from "@/lib/domain/pricing";
import { brands, daamListings } from "@/lib/mock/marketplace";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Landing");
  return { title: `${t("metaTitle")} | Daam`, description: t("metaDescription") };
}

/**
 * Photoreal 3D renders made by Muse for the hero (transparent PNGs in the daam-phones R2 bucket,
 * under landing-3d/). A phone listed here floats as a cut-out render; until its renders exist the
 * hero floats its studio photo instead.
 */
const RENDER_BASE = "https://daam-photos.qzm-daam.workers.dev/landing-3d/";
const LANDING_RENDERS: Record<string, string> = {
  "galaxy-s24-ultra": "galaxy s24 ultra",
  "iphone-17-pro-max": "iphone 17 pro max",
  "redmi-note-14-pro": "redmi note 14 pro\\b",
};
function rendersFor(modelName: string): LandingPhone["renders"] {
  const slug = Object.keys(LANDING_RENDERS).find((k) =>
    new RegExp(LANDING_RENDERS[k] ?? "^$", "i").test(modelName),
  );
  return slug
    ? {
        front: `${RENDER_BASE}${slug}/front-3q.png`,
        back: `${RENDER_BASE}${slug}/back-3q.png`,
        side: `${RENDER_BASE}${slug}/side.png`,
      }
    : undefined;
}

/** "Samsung Galaxy S24 Ultra" -> "Galaxy S24 Ultra"; also fixes catalog casing like "Iphone". */
function shortName(model: string, brand?: string): string {
  const s =
    brand && model.toLowerCase().startsWith(brand.toLowerCase() + " ")
      ? model.slice(brand.length + 1)
      : model;
  return s.replace(/^xiaomi\s+(?=redmi|poco)/i, "").replace(/\biphone\b/i, "iPhone");
}

/** Five Daam Store phones across budgets, with their studio photos as they are. */
const FEATURED = [
  /galaxy s24 ultra/i,
  /iphone 17 pro max/i,
  /redmi note 14 pro\b/i,
  /galaxy a17\b/i,
  /infinix note 60/i,
];

export default function LandingPage() {
  const stocked = daamListings.filter(
    (l) => !l.unavailable && !l.comingSoon && l.pricePkr > 0 && (l.gallery?.length ?? 0) >= 2,
  );
  const picked: LandingPhone[] = [];
  for (const re of FEATURED) {
    const l = stocked.find((x) => re.test(x.modelName) && !picked.some((p) => p.id === x.id));
    if (l) {
      picked.push({
        id: l.id,
        name: l.modelName,
        short: shortName(l.modelName, brands.find((b) => b.slug === l.brand)?.name),
        brand: brands.find((b) => b.slug === l.brand)?.name ?? l.brand,
        price: formatPKR(l.pricePkr),
        href: l.href,
        photos: [...(l.gallery ?? [])].slice(0, 4),
        renders: rendersFor(l.modelName),
      });
    }
  }
  for (const l of stocked) {
    if (picked.length >= 5) break;
    if (picked.some((p) => p.id === l.id)) continue;
    picked.push({
      id: l.id,
      name: l.modelName,
      short: shortName(l.modelName, brands.find((b) => b.slug === l.brand)?.name),
      brand: brands.find((b) => b.slug === l.brand)?.name ?? l.brand,
      price: formatPKR(l.pricePkr),
      href: l.href,
      photos: [...(l.gallery ?? [])].slice(0, 4),
    });
  }

  const inStock = daamListings.filter((l) => !l.unavailable && !l.comingSoon).length;
  const brandsInStock = new Set(daamListings.filter((l) => !l.unavailable).map((l) => l.brand));
  const storeBrands = brands.filter((b) => brandsInStock.has(b.slug) && b.name !== "Other");

  return (
    <DaamLanding
      phones={picked}
      stats={{ inStock, brands: storeBrands.length }}
      brands={storeBrands}
    />
  );
}
