import type { MockListing } from "@/lib/mock/marketplace";
import { filterListings, type BrowseFilters } from "./browse";

export { CHILD_BRANDS, matchesBrand } from "./browse";

/** Browse filters with nothing selected. */
export const EMPTY_BROWSE_FILTERS: BrowseFilters = {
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
  sort: "",
};

/**
 * The one listing count per brand. The All brands page and the browse brand filter both call
 * this, so their numbers always agree. Pass the current filters to count within them.
 */
export function countBrandListings(
  items: MockListing[],
  brand: string,
  options: {
    filters?: BrowseFilters;
    now?: Date;
    aliases?: { name: string; slug: string; aliases: string[] }[];
  } = {},
): number {
  const { filters = EMPTY_BROWSE_FILTERS, now = new Date(0), aliases = [] } = options;
  return filterListings(items, { ...filters, brand }, now, aliases).length;
}

/** Brands with at least one listing, each with its shared count, in the given order. */
export function brandsWithListings<B extends { slug: string }>(
  items: MockListing[],
  brands: readonly B[],
): { brand: B; count: number }[] {
  return brands
    .map((brand) => ({ brand, count: countBrandListings(items, brand.slug) }))
    .filter(({ count }) => count > 0);
}
