/**
 * Response types of the Daam web API `/api/app/v1/*` (source of truth: the web repo's
 * lib/validation/app-api.ts). Public fields only: the API never returns seller phone numbers,
 * contact data or a full IMEI (at most `imeiLast4`).
 */
import type { NetworkLock, PtaCheckLabel, PtaStatus } from "@/lib/domain/pta";

export type PhoneCondition =
  | "brand_new"
  | "open_box"
  | "like_new"
  | "grade_9"
  | "grade_8"
  | "grade_7"
  | "used"
  | "refurbished"
  | "for_parts";
export type DaamBand = "great" | "fair" | "high" | "unknown";
export type PartCategory = "gpu" | "cpu" | "ram" | "ssd" | "motherboard" | "psu" | "monitor";
export const PART_CATEGORIES: readonly PartCategory[] = [
  "gpu",
  "cpu",
  "ram",
  "ssd",
  "motherboard",
  "psu",
  "monitor",
];

export interface Page<T> {
  items: T[];
  page: number;
  pageSize: number;
  total: number;
  hasMore: boolean;
}

export interface StorePhoneSummary {
  id: string;
  slugId: string;
  name: string;
  brand: string;
  brandName: string;
  /** Integer PKR; 0 = price not announced yet. */
  pricePkr: number;
  available: boolean;
  comingSoon: boolean;
  condition: PhoneCondition;
  ptaStatus: PtaStatus;
  networkLock: NetworkLock;
  image: string | null;
  imageIsCutout: boolean;
  specs: { storage?: string; battery?: string; screen?: string };
  fiveG: boolean;
  launch: number | null;
  webPath: string;
}

export type SpecGroupId =
  "performance" | "display" | "camera" | "battery" | "connectivity" | "body" | "warranty";

export interface StorePhoneDetail extends StorePhoneSummary {
  gallery: string[];
  specGroups: { group: SpecGroupId; rows: { key: string; value: string }[] }[];
  colors: { name: string; hex: string | null }[];
  variants: { ram: number | null; storage: number }[];
  soldByDaam: true;
}

export interface ListingSummary {
  id: string;
  slugId: string;
  title: string;
  variantLabel: string;
  brand: string;
  brandName: string;
  pricePkr: number;
  daamBand: DaamBand;
  ptaStatus: PtaStatus;
  networkLock: NetworkLock;
  condition: PhoneCondition;
  batteryHealth: number | null;
  city: string;
  publishedAt: string;
  image: string | null;
  isDemo: boolean;
  sellerKind: "shop" | "individual";
  verification: "shop" | "id" | null;
  webPath: string;
}

export interface ListingDetail extends ListingSummary {
  gallery: string[];
  description: string;
  colorName: string;
  storageGb: number;
  ramGb: number;
  screen: string;
  body: string;
  boxStatus: string;
  accessories: string[];
  warranty: { type: string; monthsLeft: number | null };
  repairs: string[];
  functionalIssues: string[];
  purchaseMonth: string | null;
  imeiLast4: string | null;
  ptaRegType: string | null;
  ptaCheck: { label: PtaCheckLabel; checkedAt: string | null };
  daamRange: { low: number; high: number } | null;
  isNegotiable: boolean;
}

export interface LaptopSummary {
  slug: string;
  name: string;
  brand: string;
  brandName: string;
  series: string | null;
  pricePkr: number;
  available: boolean;
  image: string | null;
  keySpecs: string[];
  webPath: string;
}
export interface LaptopDetail extends LaptopSummary {
  gallery: string[];
  specs: { key: string; value: string }[];
  colours: string[];
}

export interface PcPartSummary {
  slug: string;
  name: string;
  brand: string;
  category: PartCategory;
  series: string | null;
  pricePkr: number;
  available: boolean;
  image: string | null;
  keySpecs: string[];
  webPath: string;
}
export interface PcPartDetail extends PcPartSummary {
  gallery: string[];
  specs: { key: string; value: string }[];
}

export interface BrandsResponse {
  phones: { slug: string; name: string; storeCount: number; listingCount: number }[];
  laptops: { slug: string; name: string; count: number }[];
  pcPartCategories: { id: PartCategory; count: number }[];
}

export interface SuggestResponse {
  query: string;
  store: {
    slugId: string;
    name: string;
    pricePkr: number;
    image: string | null;
    available: boolean;
    comingSoon: boolean;
  }[];
  listings: { slugId: string; title: string; variantLabel: string; pricePkr: number }[];
  brands: { slug: string; name: string }[];
}

export interface AppSnapshot {
  version: 1;
  generatedAt: string;
  storePhones: StorePhoneSummary[];
  storePhoneDetails: Record<string, StorePhoneDetail>;
  listings: ListingSummary[];
  listingDetails: Record<string, ListingDetail>;
  laptops: LaptopSummary[];
  laptopDetails: Record<string, LaptopDetail>;
  pcParts: PcPartSummary[];
  pcPartDetails: Record<string, PcPartDetail>;
}

/* ---- queries ---- */

export type StoreSort = "default" | "low" | "high" | "new";
export type ListingSort = "new" | "low" | "high" | "deals";
export type SectionSort = "default" | "low" | "high";

export interface StorePhonesQuery {
  q?: string;
  brand?: string;
  condition?: PhoneCondition;
  minPrice?: number;
  maxPrice?: number;
  inStock?: boolean;
  sort?: StoreSort;
  page?: number;
  pageSize?: number;
}
export interface ListingsQuery {
  q?: string;
  brand?: string;
  condition?: PhoneCondition;
  pta?: PtaStatus;
  city?: string;
  minPrice?: number;
  maxPrice?: number;
  sort?: ListingSort;
  page?: number;
  pageSize?: number;
}
export interface SectionQuery {
  q?: string;
  brand?: string;
  category?: PartCategory;
  minPrice?: number;
  maxPrice?: number;
  sort?: SectionSort;
  page?: number;
  pageSize?: number;
}
