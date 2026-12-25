/**
 * Hand-off from Phone Doctor to the sell wizard: `/sell?model=<slug>&storage=<gb>`.
 * Pure: the wizard passes its own catalogue and only known models/variants are accepted.
 */

export function sellHref(modelSlug: string | null, storageGb: number | null): string {
  if (!modelSlug) return "/sell";
  const params = new URLSearchParams({ model: modelSlug });
  if (storageGb) params.set("storage", String(storageGb));
  return `/sell?${params.toString()}`;
}

interface PrefillModel {
  slug: string;
  brandSlug: string;
  variants: { ramGb: number | null; storageGb: number }[];
}

export interface SellPrefill {
  brandSlug: string;
  modelSlug: string;
  storageGb: number | null;
  ramGb: number | null;
}

export function parseSellPrefill(
  params: { get(name: string): string | null },
  models: readonly PrefillModel[],
): SellPrefill | null {
  const slug = params.get("model");
  if (!slug) return null;
  const model = models.find((m) => m.slug === slug);
  if (!model) return null;
  const storage = Number(params.get("storage"));
  const matches = model.variants.filter((v) => v.storageGb === storage);
  // Pick a variant only when the storage is unambiguous (one RAM option) or the model has one.
  const variant =
    matches.length === 1 ? matches[0] : model.variants.length === 1 ? model.variants[0] : undefined;
  return {
    brandSlug: model.brandSlug,
    modelSlug: model.slug,
    storageGb: variant?.storageGb ?? null,
    ramGb: variant?.ramGb ?? null,
  };
}
