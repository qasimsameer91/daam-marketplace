/** Price bands for the store/market filter sheet (same bands as the web store). */
export const PRICE_BANDS = [
  { id: "u30", min: undefined, max: 30_000 },
  { id: "30-60", min: 30_000, max: 60_000 },
  { id: "60-100", min: 60_000, max: 100_000 },
  { id: "100-200", min: 100_000, max: 200_000 },
  { id: "200p", min: 200_000, max: undefined },
] as const satisfies readonly { id: string; min: number | undefined; max: number | undefined }[];
export type PriceBandId = (typeof PRICE_BANDS)[number]["id"];

export function bandRange(id: PriceBandId | null): { minPrice?: number; maxPrice?: number } {
  const b = PRICE_BANDS.find((x) => x.id === id);
  if (!b) return {};
  return {
    ...(b.min !== undefined ? { minPrice: b.min } : {}),
    ...(b.max !== undefined ? { maxPrice: b.max } : {}),
  };
}
