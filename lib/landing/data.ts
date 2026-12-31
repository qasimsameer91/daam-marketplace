import type { LandingPhone } from "@/components/landing/daam-landing";
import { formatPKR } from "@/lib/domain/pricing";
import { brands, daamListings } from "@/lib/mock/marketplace";

/**
 * Photoreal 3D renders made by Muse for the hero (transparent PNGs in the daam-phones R2 bucket,
 * under landing-3d/). A phone listed here floats as a cut-out render; until its renders exist the
 * hero floats its studio photo instead.
 */
export const RENDER_BASE = "https://daam-photos.qzm-daam.workers.dev/landing-3d/";
/** Which Muse renders exist per phone: "full" = 3/4 front, 3/4 back, side, lineup and pair; "card" = lineup and pair only. */
/** Muse's brand tiles (800x800, transparent), one per Pakfon Store brand. */
const BRAND_TILES = new Set([
  "apple",
  "asus",
  "google",
  "huawei",
  "lenovo",
  "lg",
  "oneplus",
  "sony",
  "honor",
  "infinix",
  "itel",
  "motorola",
  "nokia",
  "nothing",
  "oppo",
  "poco",
  "qmobile",
  "realme",
  "redmi",
  "samsung",
  "tecno",
  "vivo",
  "xiaomi",
  "zte",
]);

/** Muse's tile for a brand, when one exists. */
export function brandTileImage(slug: string): string | undefined {
  return BRAND_TILES.has(slug) ? `${RENDER_BASE}brands/${slug}.png` : undefined;
}

const LANDING_RENDERS: { slug: string; match: RegExp; set: "full" | "card" }[] = [
  { slug: "galaxy-s24-ultra", match: /galaxy s24 ultra/i, set: "full" },
  { slug: "iphone-17-pro-max", match: /iphone 17 pro max/i, set: "full" },
  { slug: "redmi-note-14-pro", match: /redmi note 14 pro\b/i, set: "full" },
  { slug: "galaxy-a17", match: /galaxy a17\b/i, set: "card" },
  { slug: "infinix-note-60-edge-5g", match: /infinix note 60 edge/i, set: "card" },
];
function rendersFor(modelName: string): LandingPhone["renders"] {
  const r = LANDING_RENDERS.find((x) => x.match.test(modelName));
  if (!r) return undefined;
  const base = `${RENDER_BASE}${r.slug}/`;
  return {
    lineup: `${base}lineup.png`,
    pair: `${base}pair.png`,
    ...(r.set === "full"
      ? {
          front: `${base}front-3q-v2.png`,
          back: `${base}back-3q-v2.png`,
          side: `${base}side-v2.png`,
        }
      : {}),
  };
}

/** "Samsung Galaxy S24 Ultra" -> "Galaxy S24 Ultra"; also fixes catalog casing like "Iphone". */
function shortName(model: string, brand?: string): string {
  const s =
    brand && model.toLowerCase().startsWith(brand.toLowerCase() + " ")
      ? model.slice(brand.length + 1)
      : model;
  return s.replace(/^xiaomi\s+(?=redmi|poco)/i, "").replace(/\biphone\b/i, "iPhone");
}

/** Five Pakfon Store phones across budgets, with their studio photos as they are. */
const FEATURED = [
  /galaxy s24 ultra/i,
  /iphone 17 pro max/i,
  /redmi note 14 pro\b/i,
  /galaxy a17\b/i,
  /infinix note 60/i,
];

/** Muse's four "why Pakfon" scenes (1600x1000, full-bleed). */
const HIGHLIGHT_IMAGES = ["sealed", "pta", "price", "backed"].map(
  (n) => `${RENDER_BASE}highlights/${n}.png`,
);

/** Everything the Apple-style landing needs, shared by /landing and the Pakfon Store home. */
export function getLandingProps() {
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

  return {
    phones: picked,
    stats: { inStock, brands: storeBrands.length },
    brands: storeBrands.map((b) => ({
      slug: b.slug,
      name: b.name,
      image: brandTileImage(b.slug),
    })),
    highlightImages: HIGHLIGHT_IMAGES,
  };
}
