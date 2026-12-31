/**
 * Pure helpers for the member's own dashboard (real mode): listing counts and the city label.
 * Kept free of Supabase so they are unit-tested directly.
 */

export type ListingStatusValue =
  "draft" | "pending_review" | "on_hold" | "active" | "sold" | "expired" | "rejected" | "removed";

export interface ListingCounts {
  active: number;
  /** pending_review + on_hold (hold reasons stay private; the seller sees "in review"). */
  pending: number;
  drafts: number;
  sold: number;
  expired: number;
  rejected: number;
  total: number;
}

export function countListings(statuses: readonly ListingStatusValue[]): ListingCounts {
  const counts: ListingCounts = {
    active: 0,
    pending: 0,
    drafts: 0,
    sold: 0,
    expired: 0,
    rejected: 0,
    total: 0,
  };
  for (const status of statuses) {
    counts.total += 1;
    switch (status) {
      case "active":
        counts.active += 1;
        break;
      case "draft":
        counts.drafts += 1;
        break;
      case "sold":
        counts.sold += 1;
        break;
      case "expired":
        counts.expired += 1;
        break;
      case "rejected":
      case "removed":
        counts.rejected += 1;
        break;
      default:
        counts.pending += 1;
    }
  }
  return counts;
}

export interface CityNames {
  slug: string;
  nameEn: string;
  nameUr: string;
}

/**
 * City name for the UI from the database row (never a raw message key). Urdu falls back to the
 * English name, and a row without names falls back to a readable version of the slug.
 */
export function cityDisplayName(city: CityNames | null | undefined, locale: string): string {
  if (!city) return "";
  const en = city.nameEn.trim();
  const ur = city.nameUr.trim();
  if (locale === "ur" && ur) return ur;
  if (en) return en;
  return city.slug
    .split("-")
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}
