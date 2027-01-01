import "server-only";
/**
 * Data for the mobile app's read-only API (`/api/app/v1/*`). Built from the same mock catalogue
 * the website uses (lib/mock/*), so web and app always agree.
 *
 * Every function here picks public fields one by one: it never spreads a mock listing, so seller
 * usernames, contact options, phone numbers, full IMEIs or reference prices cannot leak. Routes
 * additionally parse the output with the Zod schemas in lib/validation/app-api.ts.
 */
import { filterListings, matchesBrand, type BrowseFilters } from "@/lib/domain/browse";
import { isVisibleUnderSettings, ptaCheckLabel } from "@/lib/domain/pta";
import { adminSettings } from "@/lib/mock/admin";
import { DAAM_LAPTOP_IMAGES } from "@/lib/mock/daam-laptop-images";
import { DAAM_LAPTOPS, type StoreLaptop } from "@/lib/mock/daam-laptops";
import { DAAM_PC_IMAGES } from "@/lib/mock/daam-pc-images";
import { DAAM_PC_PARTS, type StorePart } from "@/lib/mock/daam-pc-parts";
import { DAAM_STORE_SPECS, type StoreSpecs } from "@/lib/mock/daam-store-specs";
import { DAAM_STORE_VARIANTS } from "@/lib/mock/daam-store-variants";
import {
  brands as BRAND_LIST,
  daamListings,
  listings as marketplaceListings,
  models,
  type MockListing,
} from "@/lib/mock/marketplace";
import { cardImage, isCutout } from "@/lib/store/card-image";
import { cardSpecsFor } from "@/lib/store/card-specs";
import { storeFacets } from "@/lib/store/facets";
import { sortPhones } from "@/lib/store/filters";
import { BRAND_NAMES as LAPTOP_BRAND_NAMES, laptopHref } from "@/lib/store/laptops";
import { PART_CATEGORIES as WEB_PART_CATEGORIES, brandKey, partHref } from "@/lib/store/pc-parts";
import { rankPhones } from "@/lib/store/search";
import type {
  BrandsResponse,
  LaptopDetail,
  LaptopSummary,
  ListingDetail,
  ListingSummary,
  ListingsQuery,
  Page,
  PcPartDetail,
  PcPartSummary,
  SectionQuery,
  SpecGroupId,
  StorePhoneDetail,
  StorePhoneSummary,
  StorePhonesQuery,
  SuggestResponse,
} from "@/lib/validation/app-api";

/* ------------------------------------------------------------------ helpers */

export function paginate<T>(list: readonly T[], page: number, pageSize: number): Page<T> {
  const start = (page - 1) * pageSize;
  const items = list.slice(start, start + pageSize);
  return { items, page, pageSize, total: list.length, hasMore: start + items.length < list.length };
}

const BRAND_NAMES = new Map(BRAND_LIST.map((b) => [b.slug, b.name]));

export function brandName(slug: string): string {
  return BRAND_NAMES.get(slug) ?? slug.charAt(0).toUpperCase() + slug.slice(1);
}

function inPriceRange(price: number, min?: number, max?: number): boolean {
  if (min === undefined && max === undefined) return true;
  // Price 0 = not announced yet: it is in no price range.
  if (price <= 0) return false;
  return (min === undefined || price >= min) && (max === undefined || price <= max);
}

const slugIdOf = (l: MockListing) => `${l.slug}-${l.shortId}`;

/* -------------------------------------------------------------- store phones */

function toStorePhoneSummary(l: MockListing): StorePhoneSummary {
  const image = cardImage(l.imageUrl);
  const facets = storeFacets(l.modelName);
  return {
    id: l.id,
    slugId: slugIdOf(l),
    name: l.modelName,
    brand: l.brand,
    brandName: brandName(l.brand),
    pricePkr: l.pricePkr,
    available: !l.unavailable,
    comingSoon: l.comingSoon === true,
    condition: l.condition,
    ptaStatus: l.ptaStatus,
    networkLock: l.networkLock,
    image,
    imageIsCutout: isCutout(image),
    specs: { ...cardSpecsFor(l.modelName) },
    fiveG: facets.fiveG,
    launch: facets.launch,
    webPath: l.href,
  };
}

let storeIndex: StorePhoneSummary[] | null = null;
/** All store phones in store order (in stock, then coming soon, then discontinued). */
export function storePhoneIndex(): StorePhoneSummary[] {
  storeIndex ??= daamListings.map(toStorePhoneSummary);
  return storeIndex;
}

export function listStorePhones(q: StorePhonesQuery): Page<StorePhoneSummary> {
  let list = storePhoneIndex().filter(
    (p) =>
      (!q.brand || matchesBrand(p.brand, q.brand)) &&
      (!q.condition || p.condition === q.condition) &&
      (!q.inStock || (p.available && !p.comingSoon)) &&
      inPriceRange(p.pricePkr, q.minPrice, q.maxPrice),
  );
  if (q.q) list = rankPhones(list, q.q);
  const sorted = sortPhones(
    list.map((p) => ({
      ...p,
      price: p.pricePkr,
      facets: { ram: [], storage: [], fiveG: p.fiveG, launch: p.launch },
    })),
    q.sort ?? "default",
  ).map(({ price: _price, facets: _facets, ...p }) => p);
  return paginate(sorted, q.page, q.pageSize);
}

type SpecKey = Exclude<keyof StoreSpecs, "source">;
const SPEC_GROUPS: { group: SpecGroupId; keys: SpecKey[] }[] = [
  { group: "performance", keys: ["os", "chipset", "cpu", "gpu", "ram", "storage"] },
  { group: "display", keys: ["display"] },
  { group: "camera", keys: ["main_camera", "front_camera"] },
  { group: "battery", keys: ["battery", "charging"] },
  { group: "connectivity", keys: ["sim", "network", "wifi", "bluetooth", "nfc"] },
  { group: "body", keys: ["fingerprint", "dimensions", "weight", "colors", "launch_date"] },
  { group: "warranty", keys: ["warranty"] },
];

export function storePhoneDetail(slugId: string): StorePhoneDetail | null {
  const shortId = slugId.slice(slugId.lastIndexOf("-") + 1);
  const l = daamListings.find((x) => x.shortId === shortId);
  if (!l || slugIdOf(l) !== slugId) return null;
  const specs = DAAM_STORE_SPECS[l.modelName];
  const options = DAAM_STORE_VARIANTS[l.modelName];
  const specGroups = specs
    ? SPEC_GROUPS.map(({ group, keys }) => ({
        group,
        rows: keys.flatMap((key) => {
          const value = specs[key];
          return value ? [{ key, value }] : [];
        }),
      })).filter((g) => g.rows.length > 0)
    : [];
  return {
    ...toStorePhoneSummary(l),
    gallery: [...(l.gallery ?? (l.imageUrl ? [l.imageUrl] : []))],
    specGroups,
    colors: (options?.colors ?? []).map((c) => ({ name: c.name, hex: c.hex })),
    // Market prices in the variant file are reference data only: never sent.
    variants: (options?.variants ?? []).map((v) => ({ ram: v.ram, storage: v.storage })),
    soldByDaam: true,
  };
}

/* ------------------------------------------------------- marketplace listings */

/** Public marketplace listings: CPID listings are hidden while app_settings forbids them. */
function publicListings(): MockListing[] {
  return marketplaceListings.filter((l) =>
    isVisibleUnderSettings(l.ptaStatus, adminSettings.allowCpidListings),
  );
}

function verificationOf(l: MockListing): "shop" | "id" | null {
  return l.verification === "shop" || l.verification === "id" ? l.verification : null;
}

function toListingSummary(l: MockListing): ListingSummary {
  return {
    id: l.id,
    slugId: slugIdOf(l),
    title: l.modelName,
    variantLabel: l.variantLabel,
    brand: l.brand,
    brandName: brandName(l.brand),
    pricePkr: l.pricePkr,
    daamBand: l.daamBand,
    ptaStatus: l.ptaStatus,
    networkLock: l.networkLock,
    condition: l.condition,
    batteryHealth: l.batteryHealth,
    city: l.citySlug,
    publishedAt: l.publishedAt,
    image: l.imageUrl,
    isDemo: l.isDemo === true,
    sellerKind: l.shopSlug ? "shop" : "individual",
    verification: verificationOf(l),
    webPath: l.href,
  };
}

const EMPTY_BROWSE: BrowseFilters = {
  q: "",
  brand: "",
  model: "",
  city: "",
  area: "",
  pta: "",
  lock: "",
  condition: "",
  storage: 0,
  ram: 0,
  min: 0,
  max: 0,
  battery: 0,
  color: "",
  seller: "",
  warranty: false,
  box: false,
  imei: false,
  checked: false,
  days: 0,
  sort: "new",
};

/**
 * `real` are the approved listings from the database (lib/data/public-listings.ts), shown first,
 * exactly like the website; the labelled sample listings follow.
 */
export function listListings(
  q: ListingsQuery,
  now: Date,
  real: readonly MockListing[] = [],
): Page<ListingSummary> {
  const filtered = filterListings(
    [...real, ...publicListings()],
    {
      ...EMPTY_BROWSE,
      q: q.q ?? "",
      brand: q.brand ?? "",
      city: q.city ?? "",
      pta: q.pta ?? "",
      condition: q.condition ?? "",
      min: q.minPrice ?? 0,
      max: q.maxPrice ?? 0,
      sort: q.sort ?? "new",
    },
    now,
    models,
  );
  return paginate(filtered.map(toListingSummary), q.page, q.pageSize);
}

export function listingDetail(
  slugId: string,
  now: Date,
  real: MockListing | null = null,
): ListingDetail | null {
  const shortId = slugId.slice(slugId.lastIndexOf("-") + 1);
  const l = real ?? publicListings().find((x) => x.shortId === shortId);
  if (!l || slugIdOf(l) !== slugId) return null;
  const d = l.detail;
  const check = ptaCheckLabel({ source: d.ptaCheckSource, checkedAt: d.ptaCheckedAt, now });
  return {
    ...toListingSummary(l),
    gallery: [...(l.gallery ?? (l.imageUrl ? [l.imageUrl] : []))],
    description: d.description,
    colorName: d.colorName,
    storageGb: l.storage,
    ramGb: l.ram,
    // The app API serves the sample catalogue only, where these are always set; "" never ships.
    screen: d.screen ?? "",
    body: d.body ?? "",
    boxStatus: d.boxStatus ?? "",
    accessories: [...d.accessories],
    warranty: { type: d.warranty.type, monthsLeft: d.warranty.monthsLeft },
    repairs: [...d.repairs],
    functionalIssues: [...d.functionalIssues],
    purchaseMonth: d.purchaseMonth,
    imeiLast4: l.imeiOnFile && /^\d{4}$/.test(d.imeiLast4) ? d.imeiLast4 : null,
    ptaRegType: d.ptaRegType,
    ptaCheck: {
      label: check.kind,
      checkedAt: check.kind === "daam_checked" ? check.checkedAt.toISOString() : null,
    },
    daamRange: d.daamRange ? { low: d.daamRange.low, high: d.daamRange.high } : null,
    isNegotiable: d.isNegotiable,
  };
}

/* --------------------------------------------------- laptops and PC parts */

function laptopKeySpecs(l: StoreLaptop): string[] {
  return [l.processor, l.ram, l.storage, l.display].filter((s): s is string => Boolean(s));
}

function toLaptopSummary(l: StoreLaptop): LaptopSummary {
  return {
    slug: l.slug,
    name: l.name,
    brand: l.brand,
    brandName: LAPTOP_BRAND_NAMES[l.brand] ?? brandName(l.brand),
    series: l.series,
    pricePkr: l.price,
    available: l.available,
    image: cardImage(DAAM_LAPTOP_IMAGES[l.slug]?.hero),
    keySpecs: laptopKeySpecs(l).slice(0, 3),
    webPath: laptopHref(l),
  };
}

function sectionSort<T extends { available: boolean; pricePkr: number }>(
  list: T[],
  sort: SectionQuery["sort"],
): T[] {
  const byPrice = (a: T, b: T) =>
    sort === "low" ? a.pricePkr - b.pricePkr : sort === "high" ? b.pricePkr - a.pricePkr : 0;
  return [...list].sort((a, b) => Number(b.available) - Number(a.available) || byPrice(a, b));
}

function searchByName<T extends { name: string; available: boolean; image: string | null }>(
  list: T[],
  query: string | undefined,
): T[] {
  return query ? rankPhones(list, query) : list;
}

export function listLaptops(q: SectionQuery): Page<LaptopSummary> {
  const list = DAAM_LAPTOPS.filter(
    (l) => (!q.brand || l.brand === q.brand) && inPriceRange(l.price, q.minPrice, q.maxPrice),
  ).map(toLaptopSummary);
  const ranked = searchByName(list, q.q);
  return paginate(q.q && !q.sort ? ranked : sectionSort(ranked, q.sort), q.page, q.pageSize);
}

export function laptopDetail(slug: string): LaptopDetail | null {
  const l = DAAM_LAPTOPS.find((x) => x.slug === slug);
  if (!l) return null;
  const rows: [string, string | null][] = [
    ["processor", l.processor],
    ["ram", l.ram],
    ["storage", l.storage],
    ["display", l.display],
    ["gpu", l.gpu],
    ["os", l.os],
    ["weight", l.weight],
  ];
  return {
    ...toLaptopSummary(l),
    gallery: [...(DAAM_LAPTOP_IMAGES[l.slug]?.gallery ?? [])],
    specs: rows.flatMap(([key, value]) => (value ? [{ key, value }] : [])),
    colours: [...l.colours],
  };
}

function toPartSummary(p: StorePart): PcPartSummary {
  return {
    slug: p.slug,
    name: p.name,
    brand: brandKey(p.brand),
    category: p.category,
    series: p.series,
    pricePkr: p.price,
    available: p.available,
    image: cardImage(DAAM_PC_IMAGES[p.slug]?.hero),
    keySpecs: p.specs.slice(0, 3).map(([, v]) => v),
    webPath: partHref(p),
  };
}

export function listPcParts(q: SectionQuery): Page<PcPartSummary> {
  const list = DAAM_PC_PARTS.filter(
    (p) =>
      (!q.category || p.category === q.category) &&
      (!q.brand || brandKey(p.brand) === q.brand) &&
      inPriceRange(p.price, q.minPrice, q.maxPrice),
  ).map(toPartSummary);
  const ranked = searchByName(list, q.q);
  return paginate(q.q && !q.sort ? ranked : sectionSort(ranked, q.sort), q.page, q.pageSize);
}

export function pcPartDetail(slug: string): PcPartDetail | null {
  const p = DAAM_PC_PARTS.find((x) => x.slug === slug);
  if (!p) return null;
  return {
    ...toPartSummary(p),
    gallery: [...(DAAM_PC_IMAGES[p.slug]?.gallery ?? [])],
    specs: p.specs.map(([key, value]) => ({ key, value })),
  };
}

/* ---------------------------------------------------------- brands, search */

export function brandsOverview(): BrandsResponse {
  const store = new Map<string, number>();
  for (const p of storePhoneIndex()) store.set(p.brand, (store.get(p.brand) ?? 0) + 1);
  const market = new Map<string, number>();
  for (const l of publicListings()) market.set(l.brand, (market.get(l.brand) ?? 0) + 1);
  const slugs = [...new Set([...BRAND_LIST.map((b) => b.slug), ...store.keys(), ...market.keys()])];
  const phones = slugs
    .map((slug) => ({
      slug,
      name: brandName(slug),
      storeCount: store.get(slug) ?? 0,
      listingCount: market.get(slug) ?? 0,
    }))
    .filter((b) => b.storeCount + b.listingCount > 0);

  const laptopCounts = new Map<string, number>();
  for (const l of DAAM_LAPTOPS) laptopCounts.set(l.brand, (laptopCounts.get(l.brand) ?? 0) + 1);
  const laptops = [...laptopCounts].map(([slug, count]) => ({
    slug,
    name: LAPTOP_BRAND_NAMES[slug] ?? brandName(slug),
    count,
  }));

  const partCounts = new Map<string, number>();
  for (const p of DAAM_PC_PARTS) partCounts.set(p.category, (partCounts.get(p.category) ?? 0) + 1);
  const pcPartCategories = WEB_PART_CATEGORIES.map((id) => ({
    id,
    count: partCounts.get(id) ?? 0,
  }));

  return { phones, laptops, pcPartCategories };
}

export const SUGGEST_LIMIT = 6;

export function suggest(query: string): SuggestResponse {
  const q = query.trim();
  if (q === "") return { query: "", store: [], listings: [], brands: [] };
  const store = rankPhones(storePhoneIndex(), q, SUGGEST_LIMIT).map((p) => ({
    slugId: p.slugId,
    name: p.name,
    pricePkr: p.pricePkr,
    image: p.image,
    available: p.available,
    comingSoon: p.comingSoon,
  }));
  const listings = listListings(
    { q, page: 1, pageSize: 4, sort: "new" } as ListingsQuery,
    new Date(),
  ).items.map((l) => ({
    slugId: l.slugId,
    title: l.title,
    variantLabel: l.variantLabel,
    pricePkr: l.pricePkr,
  }));
  const lower = q.toLowerCase();
  const brands = brandsOverview()
    .phones.filter((b) => b.name.toLowerCase().startsWith(lower) || b.slug.startsWith(lower))
    .slice(0, 4)
    .map((b) => ({ slug: b.slug, name: b.name }));
  return { query: q, store, listings, brands };
}
