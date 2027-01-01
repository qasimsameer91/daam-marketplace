/**
 * Phase 3 mock marketplace data, shaped like the plan §17 schema (`listings` + joined catalog
 * and location names). Replaced by Supabase queries in Phases 4 and 6.
 *
 * Public shape only: no phone numbers and no full IMEI (just `imeiLast4`).
 */
import type { ListingCardData } from "@/components/daam/listing-card";
import type {
  Accessory,
  BodyCondition,
  BoxStatus,
  FunctionalIssue,
  Repair,
  ScreenCondition,
  WarrantyType,
} from "@/lib/domain/condition";
import type { PtaCheckSource, PtaRegType } from "@/lib/domain/pta";
import { DESIGN_NOW, sampleListings } from "./design-samples";
import { EXTRA_PHONES } from "./extra-listings";
import { DAAM_PHONES } from "./daam-catalog";
import { bandForPrice } from "@/lib/domain/daam-meter";
import { DAAM_STORE_IMAGES } from "./daam-store-images";
import { DAAM_COMING_SOON } from "./daam-coming-soon";

export const mockNow = DESIGN_NOW;
export const brands = [
  ["apple", "Apple"],
  ["samsung", "Samsung"],
  ["google", "Google Pixel"],
  ["oneplus", "OnePlus"],
  ["xiaomi", "Xiaomi"],
  ["redmi", "Redmi"],
  ["poco", "Poco"],
  ["oppo", "Oppo"],
  ["vivo", "Vivo"],
  ["realme", "Realme"],
  ["tecno", "Tecno"],
  ["infinix", "Infinix"],
  ["huawei", "Huawei"],
  ["honor", "Honor"],
  ["motorola", "Motorola"],
  ["nokia", "Nokia"],
  ["sony", "Sony"],
  ["lg", "LG"],
  ["nothing", "Nothing"],
  ["asus", "Asus"],
  ["itel", "itel"],
  ["qmobile", "QMobile"],
  ["zte", "ZTE"],
  ["lenovo", "Lenovo"],
  ["other", "Other"],
].map(([slug, name]) => ({ slug: slug!, name: name! }));
export const cities = [
  "lahore",
  "karachi",
  "islamabad",
  "rawalpindi",
  "faisalabad",
  "multan",
] as const;
export type MockCity = (typeof cities)[number];

export const models = [
  { slug: "iphone-14-pro", brand: "apple", name: "iPhone 14 Pro", aliases: ["14 pro"] },
  {
    slug: "iphone-13-pro-max",
    brand: "apple",
    name: "iPhone 13 Pro Max",
    aliases: ["13 pm", "13 pro max"],
  },
  {
    slug: "galaxy-s23-ultra",
    brand: "samsung",
    name: "Galaxy S23 Ultra",
    aliases: ["s23u", "s23 ultra"],
  },
  { slug: "redmi-note-13", brand: "redmi", name: "Redmi Note 13", aliases: ["note 13"] },
  { slug: "pixel-7-pro", brand: "google", name: "Pixel 7 Pro", aliases: ["p7p", "pixel 7p"] },
  { slug: "galaxy-a54", brand: "samsung", name: "Galaxy A54", aliases: ["a54"] },
  // LG (Korean Android sets are common in Pakistan — carrier-locked LG U+ / SKT / KT).
  { slug: "lg-v50-thinq", brand: "lg", name: "LG V50 ThinQ 5G", aliases: ["v50", "lg v50"] },
  { slug: "lg-v60-thinq", brand: "lg", name: "LG V60 ThinQ 5G", aliases: ["v60", "lg v60"] },
  { slug: "lg-g8-thinq", brand: "lg", name: "LG G8 ThinQ", aliases: ["g8", "lg g8"] },
  { slug: "lg-velvet", brand: "lg", name: "LG Velvet", aliases: ["velvet"] },
  {
    slug: "lg-v50-thinq-korean",
    brand: "lg",
    name: "LG V50 ThinQ (Korean / LG U+)",
    aliases: ["lg u+", "lgu+", "korean v50", "v50 skt", "v50 kt"],
  },
  {
    slug: "lg-v60-thinq-korean",
    brand: "lg",
    name: "LG V60 ThinQ (Korean / LG U+)",
    aliases: ["lg u+", "lgu+", "korean v60"],
  },
  // Samsung Japan (docomo / au) sets.
  {
    slug: "galaxy-s23-jp",
    brand: "samsung",
    name: "Galaxy S23 (Japan / docomo)",
    aliases: ["s23 jp", "s23 japan"],
  },
  {
    slug: "galaxy-note20-ultra-jp",
    brand: "samsung",
    name: "Galaxy Note20 Ultra (Japan / au)",
    aliases: ["note20 jp"],
  },
  { slug: "honor-magic6-pro", brand: "honor", name: "Honor Magic6 Pro", aliases: ["magic 6 pro"] },
  { slug: "honor-90", brand: "honor", name: "Honor 90", aliases: ["honor90"] },
  { slug: "nothing-phone-2", brand: "nothing", name: "Nothing Phone (2)", aliases: ["phone 2"] },
  {
    slug: "asus-rog-phone-7",
    brand: "asus",
    name: "Asus ROG Phone 7",
    aliases: ["rog 7", "rog phone 7"],
  },
  { slug: "itel-a70", brand: "itel", name: "itel A70", aliases: ["a70"] },
  { slug: "zte-nubia-z50", brand: "zte", name: "ZTE Nubia Z50", aliases: ["nubia z50"] },
];

/** Extra detail shown on the listing page (plan §7.2 specification fields). */
export interface MockListingDetail {
  description: string;
  colorName: string;
  /** null: the seller didn't say (real listings; samples always have one). */
  screen: ScreenCondition | null;
  body: BodyCondition | null;
  boxStatus: BoxStatus | null;
  accessories: Accessory[];
  warranty: { type: WarrantyType; monthsLeft: number | null };
  repairs: Repair[];
  functionalIssues: FunctionalIssue[];
  purchaseMonth: string | null;
  imeiLast4: string;
  ptaRegType: PtaRegType | null;
  ptaCheckSource: PtaCheckSource;
  ptaCheckedAt: string | null;
  /** Daam Meter p25–p75; null when there aren't enough comparables. */
  daamRange: { low: number; high: number } | null;
  isNegotiable: boolean;
  contact: { chat: boolean; whatsapp: boolean; call: boolean };
  imageCount: number;
  viewCount: number;
}

export interface MockListing extends ListingCardData {
  slug: string;
  shortId: string;
  brand: string;
  model: string;
  citySlug: string;
  areaSlug: string;
  storage: number;
  ram: number;
  /** Lower-case colour name ("black"); real listings use the catalogue colour, "" when unknown. */
  color: string;
  warranty: boolean;
  box: boolean;
  imeiOnFile: boolean;
  checked: boolean;
  /** Exactly one of these is set: individual seller or shop. */
  sellerUsername: string;
  shopSlug: string | null;
  /** Box-packed phones sold by Daam itself (official stock) vs listed by sellers. */
  soldByDaam?: boolean;
  /** Studio catalog photos (hero, camera, profile, pedestal) for Daam store phones. */
  gallery?: readonly string[];
  /** Daam store phone not stocked yet: shown with a "Will be available soon" tag, can't be bought. */
  comingSoon?: boolean;
  detail: MockListingDetail;
}

const SELLERS = ["hafeez-mobile-hub", "ayesha.k", "bilal_r", "usman.tech"] as const;

const DETAILS: MockListingDetail[] = [
  {
    description:
      "PTA approved, official box with matching IMEI. Always used with a case and screen protector. Battery 88%, no repairs. IMEI can be checked at the shop before payment.",
    colorName: "Space Black",
    screen: "flawless",
    body: "minor_marks",
    boxStatus: "box_matching_imei",
    accessories: ["cable", "case", "original_receipt"],
    warranty: { type: "shop", monthsLeft: 1 },
    repairs: ["none"],
    functionalIssues: ["none"],
    purchaseMonth: "2023-01-01",
    imeiLast4: "4821",
    ptaRegType: "individual_tax_paid",
    ptaCheckSource: "daam_checked",
    ptaCheckedAt: "2026-11-02T09:00:00Z",
    daamRange: { low: 192_000, high: 210_000 },
    isNegotiable: true,
    contact: { chat: true, whatsapp: true, call: true },
    imageCount: 5,
    viewCount: 412,
  },
  {
    description:
      "Non-PTA, factory unlocked, bought from Dubai. Like new, no scratches. Comes with box and original cable. Works on Wi-Fi; SIM time limit applies.",
    colorName: "Phantom Black",
    screen: "flawless",
    body: "flawless",
    boxStatus: "box_matching_imei",
    accessories: ["cable"],
    warranty: { type: "none", monthsLeft: null },
    repairs: ["none"],
    functionalIssues: ["none"],
    purchaseMonth: "2024-02-01",
    imeiLast4: "0937",
    ptaRegType: null,
    ptaCheckSource: "seller_declared",
    ptaCheckedAt: null,
    daamRange: { low: 205_000, high: 225_000 },
    isNegotiable: true,
    contact: { chat: true, whatsapp: true, call: false },
    imageCount: 4,
    viewCount: 188,
  },
  {
    description:
      "JV iPhone, not PTA approved. Battery 79%, screen replaced last year. Face ID works. Selling because I bought a PTA phone.",
    colorName: "Sierra Blue",
    screen: "replaced",
    body: "visible_marks",
    boxStatus: "no_box",
    accessories: [],
    warranty: { type: "none", monthsLeft: null },
    repairs: ["screen"],
    functionalIssues: ["none"],
    purchaseMonth: null,
    imeiLast4: "5512",
    ptaRegType: null,
    ptaCheckSource: "seller_declared",
    ptaCheckedAt: null,
    daamRange: { low: 112_000, high: 124_000 },
    isNegotiable: false,
    contact: { chat: true, whatsapp: false, call: false },
    imageCount: 3,
    viewCount: 96,
  },
  {
    description:
      "Patched (CPID) phone. Heavy use, back has scratches. Speaker is a little low. Selling as is.",
    colorName: "Midnight Black",
    screen: "visible_scratches",
    body: "visible_marks",
    boxStatus: "no_box",
    accessories: ["charger"],
    warranty: { type: "none", monthsLeft: null },
    repairs: ["battery"],
    functionalIssues: ["speaker"],
    purchaseMonth: "2024-05-01",
    imeiLast4: "7710",
    ptaRegType: null,
    ptaCheckSource: "seller_declared",
    ptaCheckedAt: null,
    daamRange: null,
    isNegotiable: true,
    contact: { chat: true, whatsapp: true, call: true },
    imageCount: 2,
    viewCount: 31,
  },
];

const slugFor = (modelName: string, variantLabel: string) =>
  `${modelName} ${variantLabel}`
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

/** Short ids are 8 lowercase alphanumerics (nanoid(8) in production). */
const shortIdFor = (n: number) => `d${(n * 7919 + 104729).toString(36).padStart(7, "0").slice(-7)}`;

export function listingHref(slug: string, shortId: string): string {
  return `/listing/${slug}-${shortId}`;
}

/** Daam Store product pages live under /store, apart from marketplace listings. */
export function storeHref(slug: string, shortId: string): string {
  return `/store/${slug}-${shortId}`;
}

/**
 * A sample's description and condition fields, made from its own card values. The four DETAILS
 * entries were reused across every generated sample, so a "PTA Approved, Like New, 93%" card could
 * open on "JV iPhone, not PTA approved. Battery 79%, screen replaced" with "No box" under
 * "Official import (box pack)". These keep the page in line with the card.
 */
function consistentSampleDetail(
  base: MockListingDetail,
  s: {
    ptaStatus: MockListing["ptaStatus"];
    networkLock: MockListing["networkLock"];
    condition: MockListing["condition"];
    batteryHealth: number | null;
    box: boolean;
  },
): MockListingDetail {
  const likeNew =
    s.condition === "like_new" || s.condition === "brand_new" || s.condition === "open_box";
  const clean = likeNew || s.condition === "grade_9";
  const pta =
    s.ptaStatus === "pta_approved"
      ? "PTA approved."
      : s.ptaStatus === "cpid_patched"
        ? "Patched (CPID) phone, not PTA approved."
        : s.networkLock === "jv"
          ? "JV phone, not PTA approved."
          : s.ptaStatus === "non_pta"
            ? "Non-PTA, factory unlocked. A local SIM works for a limited time only."
            : "PTA status not confirmed.";
  const looks = likeNew
    ? "Like new, no scratches."
    : clean
      ? "Very clean, light signs of use."
      : "Used, with small marks on the body.";
  const battery = s.batteryHealth !== null ? ` Battery health ${s.batteryHealth}%.` : "";
  const box = s.box ? " Comes with the box." : " No box.";
  return {
    ...base,
    description: `${pta} ${looks}${battery}${box} Check the IMEI on 8484 before you pay.`,
    screen: likeNew ? "flawless" : clean ? "minor_scratches" : "visible_scratches",
    body: likeNew ? "flawless" : clean ? "minor_marks" : "visible_marks",
    boxStatus: s.box ? "box_matching_imei" : "no_box",
    accessories: s.box ? ["cable"] : [],
    repairs: ["none"],
    functionalIssues: ["none"],
    ptaRegType:
      s.ptaStatus === "pta_approved" ? (s.box ? "official_import" : "individual_tax_paid") : null,
  };
}

const base = sampleListings.map((listing, i): MockListing => {
  const sellerUsername = SELLERS[i % SELLERS.length]!;
  const slug = slugFor(listing.modelName, listing.variantLabel);
  const shortId = shortIdFor(i + 1);
  return {
    ...listing,
    slug,
    shortId,
    href: listingHref(slug, shortId),
    brand: ["apple", "samsung", "apple", "redmi"][i]!,
    model: ["iphone-14-pro", "galaxy-s23-ultra", "iphone-13-pro-max", "redmi-note-13"][i]!,
    citySlug: listing.city.toLowerCase(),
    areaSlug: listing.area?.toLowerCase() ?? "",
    storage: i === 2 ? 128 : 256,
    ram: i === 1 ? 12 : i === 3 ? 8 : 6,
    color: i % 2 ? "black" : "silver",
    warranty: i === 0,
    box: i < 2,
    imeiOnFile: true,
    checked: i === 0,
    imageUrl: null,
    isDemo: true,
    sellerUsername,
    shopSlug: sellerUsername === "hafeez-mobile-hub" ? "hafeez-mobile-hub" : null,
    detail: { ...DETAILS[i]!, imageCount: 1 },
  };
});

const rawListings: MockListing[] = [
  ...base,
  ...Array.from({ length: 8 }, (_, i): MockListing => {
    const source = base[i % base.length]!;
    const google = i === 2 || i === 6;
    const modelName = google ? "Pixel 7 Pro" : source.modelName;
    const variantLabel = google ? "12/128GB" : source.variantLabel;
    const ptaStatus = i % 3 === 0 ? "non_pta" : "pta_approved";
    const slug = slugFor(modelName, variantLabel);
    const shortId = shortIdFor(i + 5);
    const sellerUsername = SELLERS[(i + 1) % SELLERS.length]!;
    return {
      ...source,
      id: `mock-${i + 5}`,
      imageUrl: null,
      isDemo: true,
      slug,
      shortId,
      href: listingHref(slug, shortId),
      modelName,
      variantLabel,
      ...(google ? { brand: "google", model: "pixel-7-pro", ram: 12, storage: 128 } : {}),
      pricePkr: google ? 72000 + i * 1500 : source.pricePkr - 12000 + i * 1000,
      citySlug: cities[(i + 2) % cities.length]!,
      city: cities[(i + 2) % cities.length]!,
      area: null,
      areaSlug: "",
      ptaStatus,
      networkLock: "factory_unlocked",
      condition: i % 2 ? "grade_8" : "like_new",
      batteryHealth: source.brand === "apple" ? 84 + (i % 3) * 4 : null,
      daamBand: i % 3 === 0 ? "great" : "fair",
      isFeatured: false,
      isFavorited: false,
      checked: false,
      warranty: i % 3 === 0,
      box: i % 2 === 0,
      verification:
        sellerUsername === "hafeez-mobile-hub"
          ? "shop"
          : sellerUsername === "ayesha.k"
            ? "id"
            : null,
      sellerUsername,
      shopSlug: sellerUsername === "hafeez-mobile-hub" ? "hafeez-mobile-hub" : null,
      publishedAt: new Date(mockNow.getTime() - (i + 1) * 86400000).toISOString(),
      detail: {
        ...consistentSampleDetail(DETAILS[i % 2]!, {
          ptaStatus,
          networkLock: "factory_unlocked",
          condition: i % 2 ? "grade_8" : "like_new",
          batteryHealth: source.brand === "apple" ? 84 + (i % 3) * 4 : null,
          box: i % 2 === 0,
        }),
        imageCount: 1,
        ptaCheckSource: "seller_declared",
        ptaCheckedAt: null,
      },
    };
  }),
  // A diverse card per catalog model so Browse shows every brand's phones (not just a few).
  ...EXTRA_PHONES.map((p, i): MockListing => {
    const slug = slugFor(p.name, p.variant);
    const shortId = shortIdFor(i + 100);
    const sellerUsername = SELLERS[i % SELLERS.length]!;
    const colors = ["black", "silver", "green"] as const;
    return {
      id: `extra-${i}`,
      slug,
      shortId,
      href: listingHref(slug, shortId),
      modelName: p.name,
      variantLabel: p.variant,
      pricePkr: p.price,
      // Marketplace samples are sellers' listings. Pakfon's own stock lives in the Store
      // (daamListings); marking these "sold by Daam" hid their Sample badge on the cards.
      soldByDaam: false,
      daamBand: (["great", "fair", "high"] as const)[i % 3]!,
      ptaStatus: p.pta,
      networkLock: p.lock,
      condition: p.condition,
      batteryHealth: p.battery,
      city: p.city,
      citySlug: p.city,
      area: null,
      areaSlug: "",
      publishedAt: new Date(mockNow.getTime() - (i + 1) * 43200000).toISOString(),
      imageUrl: null,
      isDemo: true,
      isFeatured: false,
      isFavorited: false,
      verification: sellerUsername === "hafeez-mobile-hub" ? "shop" : null,
      brand: p.brand,
      model: p.model,
      storage: p.storage,
      ram: p.ram,
      color: colors[i % colors.length]!,
      warranty: i % 4 === 0,
      box: p.condition === "like_new",
      imeiOnFile: true,
      checked: false,
      sellerUsername,
      shopSlug: sellerUsername === "hafeez-mobile-hub" ? "hafeez-mobile-hub" : null,
      detail: {
        ...consistentSampleDetail(DETAILS[i % DETAILS.length]!, {
          ptaStatus: p.pta,
          networkLock: p.lock,
          condition: p.condition,
          batteryHealth: p.battery,
          box: p.condition === "like_new",
        }),
        imageCount: 1,
        ptaCheckSource: "seller_declared",
        ptaCheckedAt: null,
      },
    };
  }),
];

/**
 * Daam Meter for the demo listings, the way plan §10 describes it: the typical range is the
 * p25–p75 of comparable listings (same model and storage, new vs used kept apart). The plan wants
 * 5 comparables; the demo set is small, so 3 here, and fewer gives no range ("unknown"); the band then follows from the price. Before this, demo cards got "great /
 * fair / high" in turn and every listing borrowed one fixed range from another phone, so an
 * iPhone 15 Pro Max at Rs 331,000 said "Great daam" under "Typical price Rs 192,000 – 210,000".
 */
const MIN_COMPARABLES = 3;
function quantile(sorted: number[], q: number): number {
  const pos = (sorted.length - 1) * q;
  const lo = Math.floor(pos);
  const hi = Math.ceil(pos);
  return Math.round(sorted[lo]! + (sorted[hi]! - sorted[lo]!) * (pos - lo));
}
function withDaamMeter(all: MockListing[]): MockListing[] {
  const isNew = (l: MockListing) => l.condition === "brand_new" || l.condition === "open_box";
  const key = (l: MockListing) => `${l.model}|${l.storage}|${isNew(l) ? "new" : "used"}`;
  const groups = new Map<string, number[]>();
  for (const l of all) groups.set(key(l), [...(groups.get(key(l)) ?? []), l.pricePkr]);
  return all.map((l) => {
    const prices = [...(groups.get(key(l)) ?? [])].sort((a, b) => a - b);
    const range =
      prices.length >= MIN_COMPARABLES
        ? { low: quantile(prices, 0.25), high: quantile(prices, 0.75) }
        : null;
    return {
      ...l,
      daamBand: bandForPrice(l.pricePkr, range),
      detail: { ...l.detail, daamRange: range },
    };
  });
}

export const listings: MockListing[] = withDaamMeter(rawListings);

export const areas = [...new Set(listings.map((l) => l.areaSlug).filter(Boolean))];

const DAAM_CITIES = [
  "lahore",
  "karachi",
  "islamabad",
  "rawalpindi",
  "faisalabad",
  "multan",
] as const;

/**
 * Daam's own box-packed catalogue (names + prices supplied by the owner). Brand-new, sealed,
 * PTA-approved stock sold by Daam itself. Shown only in the "From Daam" box-packed category;
 * images are placeholders (no third-party photos are shipped).
 */
/** Stocked catalogue first, then "coming soon" phones (price 0 = price not announced yet). */
const DAAM_STORE_PHONES = [
  ...DAAM_PHONES.map((p) => ({ ...p, comingSoon: false })),
  ...DAAM_COMING_SOON.map((p) => ({
    ...p,
    price: p.price ?? 0,
    available: false,
    comingSoon: true,
  })),
];

/** Store order: in stock, then coming soon, then discontinued. */
function storeRank(l: MockListing): number {
  if (l.comingSoon) return 1;
  return l.unavailable ? 2 : 0;
}

export const daamListings: MockListing[] = DAAM_STORE_PHONES.map((p, i): MockListing => {
  const slug = slugFor(p.name, "box");
  const shortId = shortIdFor(i + 5000);
  const storageMatch = p.name.match(/(\d+)\s?GB\)/i) ?? p.name.match(/(\d+)\s?TB\)/i);
  const gallery = DAAM_STORE_IMAGES[p.name];
  return {
    id: `daam-${i}`,
    slug,
    shortId,
    href: storeHref(slug, shortId),
    modelName: p.name,
    variantLabel: "Box packed · New",
    pricePkr: p.price,
    daamBand: "fair",
    ptaStatus: "pta_approved",
    networkLock: "factory_unlocked",
    condition: "brand_new",
    batteryHealth: null,
    city: DAAM_CITIES[i % DAAM_CITIES.length]!,
    citySlug: DAAM_CITIES[i % DAAM_CITIES.length]!,
    area: null,
    areaSlug: "",
    publishedAt: new Date(mockNow.getTime() - (i + 1) * 3600000).toISOString(),
    imageUrl: gallery?.[0] ?? null,
    isDemo: true,
    isFeatured: false,
    isFavorited: false,
    verification: null,
    brand: p.brand,
    model: slugFor(p.name, ""),
    storage: storageMatch ? Number(storageMatch[1]) : 128,
    ram: 0,
    color: "black",
    warranty: true,
    box: true,
    imeiOnFile: true,
    checked: true,
    soldByDaam: true,
    unavailable: !p.available,
    comingSoon: p.comingSoon,
    sellerUsername: "daam-official",
    shopSlug: null,
    gallery,
    detail: {
      ...DETAILS[0]!,
      imageCount: gallery?.length ?? 1,
      ptaCheckSource: "seller_declared",
      ptaCheckedAt: null,
      ptaRegType: "official_import",
    },
  };
}).sort((a, b) => storeRank(a) - storeRank(b));

/** Resolve `/listing/[slug]-[shortId]`: the short id is the last dash-separated segment. */
export function findListingBySlugId(slugId: string): MockListing | undefined {
  const shortId = slugId.slice(slugId.lastIndexOf("-") + 1);
  return listings.find((l) => l.shortId === shortId);
}

/** A Daam Store phone by `/store/[slug]-[shortId]`. */
export function findStorePhone(slugId: string): MockListing | undefined {
  const shortId = slugId.slice(slugId.lastIndexOf("-") + 1);
  return daamListings.find((l) => l.shortId === shortId);
}

/**
 * "More from Daam Store": phones in the same price band (closest price first). Mostly the same
 * brand, plus two from other brands so a buyer comparing an iPhone also sees e.g. a Samsung at
 * that price. In stock with photos only; never marketplace listings.
 */
export function moreFromStore(phone: MockListing, limit = 8): MockListing[] {
  const pool = daamListings.filter(
    (l) => l.id !== phone.id && l.imageUrl && !l.unavailable && l.pricePkr > 0,
  );
  const base = phone.pricePkr > 0 ? phone.pricePkr : 0;
  const gap = (l: MockListing) => (base ? Math.abs(l.pricePkr - base) / base : 0);
  const byPrice = (a: MockListing, b: MockListing) => gap(a) - gap(b);
  const pick = (list: MockListing[], n: number) => {
    // Prefer the ±20% band; widen only if the band is short.
    const near = list.filter((l) => gap(l) <= 0.2).sort(byPrice);
    const far = list.filter((l) => gap(l) > 0.2).sort(byPrice);
    return [...near, ...far].slice(0, n);
  };
  const others = pick(
    pool.filter((l) => l.brand !== phone.brand),
    2,
  );
  const same = pick(
    pool.filter((l) => l.brand === phone.brand),
    limit - others.length,
  );
  const result = [...same];
  // Put the other brands 3rd and 6th so they are seen, not buried at the end.
  if (others[0]) result.splice(Math.min(2, result.length), 0, others[0]);
  if (others[1]) result.splice(Math.min(5, result.length), 0, others[1]);
  return result.slice(0, limit);
}

/** Same model first, then same brand; never the listing itself. */
export function similarListings(listing: MockListing, limit = 4): MockListing[] {
  return listings
    .filter((l) => l.id !== listing.id)
    .sort(
      (a, b) =>
        Number(b.model === listing.model) - Number(a.model === listing.model) ||
        Number(b.brand === listing.brand) - Number(a.brand === listing.brand),
    )
    .slice(0, limit);
}

export function listingsBySeller(username: string): MockListing[] {
  return listings.filter((l) => l.sellerUsername === username);
}

export function listingsByShop(slug: string): MockListing[] {
  return listings.filter((l) => l.shopSlug === slug);
}

/**
 * Mock Daam Meter ranges by model slug for the sell wizard's live meter. Phase 7 computes real
 * p25–p75 ranges from comparables + price_references.
 */
export function mockDaamRanges(): Record<string, { low: number; high: number }> {
  const ranges: Record<string, { low: number; high: number }> = {};
  for (const l of listings) {
    if (l.detail.daamRange && !ranges[l.model]) ranges[l.model] = l.detail.daamRange;
  }
  return ranges;
}
