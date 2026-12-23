import imageManifest from "@/public/phones/catalog/manifest.json";

/** Match only the exact From Daam stock model, never a similar model. */
export function getDaamCatalogueReference(name: string, brand: string) {
  const stockName = name.replace(/\s*\([^)]*\d+\s*(?:GB|TB)[^)]*\)\s*$/i, "").trim();
  const modelName = brand === "redmi" ? stockName.replace(/^Xiaomi\s+(?=Redmi\b)/i, "") : stockName;

  return imageManifest.modelReferences.find(
    (entry) =>
      entry.generationStatus.startsWith("ai-illustrative") &&
      brand === entry.brand.toLowerCase() &&
      (modelName.toLowerCase() === entry.model.toLowerCase() ||
        stockName.toLowerCase() === `${entry.brand} ${entry.model}`.toLowerCase()),
  );
}

/** Manufacturer-published colour options; these do not assert Daam stock availability. */
export function getDaamManufacturerColors(name: string, brand: string) {
  const reference = getDaamCatalogueReference(name, brand);
  if (!reference) return [];
  return imageManifest.combinations
    .filter(
      (entry) =>
        entry.brand === reference.brand &&
        entry.modelId === reference.modelId &&
        entry.referenceSource &&
        entry.color !== "default",
    )
    .map((entry) => ({ name: entry.color, hex: entry.colorHex }));
}
