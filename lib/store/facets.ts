import "server-only";
import { DAAM_STORE_SPECS } from "@/lib/mock/daam-store-specs";
import { DAAM_STORE_VARIANTS } from "@/lib/mock/daam-store-variants";
import { phoneFacets, type PhoneFacets } from "./filters";

const cache = new Map<string, PhoneFacets>();

/**
 * Filter facets (RAM, storage, 5G, launch) for one store phone, by its exact name. Read on the
 * server from the spec and variant files, so those files never reach the browser.
 */
export function storeFacets(modelName: string): PhoneFacets {
  let hit = cache.get(modelName);
  if (!hit) {
    hit = phoneFacets(
      modelName,
      DAAM_STORE_SPECS[modelName],
      DAAM_STORE_VARIANTS[modelName]?.variants,
    );
    cache.set(modelName, hit);
  }
  return hit;
}
