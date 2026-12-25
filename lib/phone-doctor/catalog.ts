import "server-only";
import { getSellCatalog, type CatalogModel, type SellCatalog } from "@/lib/catalog/seed-catalog";
import { DAAM_PHONES } from "@/lib/mock/daam-catalog";
import { DAAM_COMING_SOON } from "@/lib/mock/daam-coming-soon";
import type { ReferencePrice } from "./estimate";
import type { DoctorCatalog } from "./types";
import {
  buildPriceIndex,
  candidateNames,
  lookupReferencePrice,
  type PriceIndex,
} from "./reference-price";

let priceIndex: PriceIndex | null = null;

/** Daam Store prices first, then coming-soon market prices. Catalogue data is read, never changed. */
function getPriceIndex(): PriceIndex {
  priceIndex ??= buildPriceIndex([
    ...DAAM_PHONES.map((p) => ({ name: p.name, price: p.price, source: "daam_store" as const })),
    ...DAAM_COMING_SOON.map((p) => ({
      name: p.name,
      price: p.price,
      source: "coming_soon" as const,
    })),
  ]);
  return priceIndex;
}

function namesFor(model: CatalogModel, catalog: SellCatalog): string[] {
  const brand = catalog.brands.find((b) => b.slug === model.brandSlug);
  const parent = brand?.parentSlug
    ? catalog.brands.find((b) => b.slug === brand.parentSlug)
    : undefined;
  return candidateNames({
    name: model.name,
    brandName: brand?.name ?? "",
    parentBrandName: parent?.name ?? null,
  });
}

export function displayName(model: CatalogModel, catalog: SellCatalog): string {
  const brand = catalog.brands.find((b) => b.slug === model.brandSlug)?.name ?? "";
  const first = brand.split(/\s+/)[0] ?? "";
  // "Galaxy S23" → "Samsung Galaxy S23"; "OnePlus 12" stays as is.
  return first && !model.name.toLowerCase().startsWith(first.toLowerCase())
    ? `${first} ${model.name}`
    : model.name;
}

export function referencePriceFor(
  model: CatalogModel,
  catalog: SellCatalog,
  storageGb: number | null,
): ReferencePrice | null {
  return lookupReferencePrice(getPriceIndex(), namesFor(model, catalog), storageGb);
}

export async function getDoctorCatalog(): Promise<DoctorCatalog> {
  const catalog = await getSellCatalog();
  return {
    brands: catalog.brands
      .filter((b) => b.slug !== "other")
      .map((b) => ({ slug: b.slug, name: b.name })),
    models: catalog.models.map((m) => ({
      slug: m.slug,
      brandSlug: m.brandSlug,
      name: m.name,
      aliases: m.aliases,
      popularity: m.popularity,
      variants: m.variants,
      priced: referencePriceFor(m, catalog, null) !== null,
    })),
  };
}

export async function findDoctorModel(
  slug: string,
): Promise<{ model: CatalogModel; catalog: SellCatalog } | null> {
  const catalog = await getSellCatalog();
  const model = catalog.models.find((m) => m.slug === slug);
  return model ? { model, catalog } : null;
}
