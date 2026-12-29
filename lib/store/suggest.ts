import type { CardSpecs } from "./card-specs";
import { rankPhones } from "./search";

/** One row of the store search suggestions (no seller or contact data: Daam's own stock). */
export interface StoreSuggestion {
  id: string;
  name: string;
  href: string;
  /** Integer PKR; 0 = price not announced yet. */
  price: number;
  image: string | null;
  available: boolean;
  comingSoon: boolean;
  /** Storage, battery and screen size (unknown ones left out). */
  specs?: CardSpecs;
}

export const SUGGESTION_LIMIT = 6;
export const MAX_QUERY_LENGTH = 80;

/** Top store phones for a query, best first. */
export function suggestPhones(
  phones: StoreSuggestion[],
  query: string,
  limit = SUGGESTION_LIMIT,
): StoreSuggestion[] {
  const q = query.slice(0, MAX_QUERY_LENGTH);
  if (q.trim() === "") return [];
  return rankPhones(phones, q, limit);
}
