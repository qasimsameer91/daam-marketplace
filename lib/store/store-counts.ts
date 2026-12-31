/**
 * One source for the store's phone counts, so every count on the store pages agrees: `total` is
 * every phone in the list (in stock, out of stock and coming soon), `inStock` the ones a buyer can
 * pick now. The store page header and the catalogue's results line both read from here.
 */
export interface StoreCounts {
  total: number;
  inStock: number;
}

export function storeCounts(phones: readonly { available: boolean }[]): StoreCounts {
  let inStock = 0;
  for (const p of phones) if (p.available) inStock += 1;
  return { total: phones.length, inStock };
}
