// Image resolver for the box-packed (From Daam) page only.
// Reads GSMArena-scraped images from the manifest. Returns the full gallery
// (array) or a single image path.

import manifest from "./box-packed-manifest.json";

type Manifest = Record<string, string[]>;
const typed = manifest as Manifest;

export function getBoxPackedImages(name: string, brand: string): string[] {
  const key = `${brand}::${name}`;
  return typed[key] ?? [];
}

export function getBoxPackedImage(name: string, brand: string): string | null {
  const imgs = getBoxPackedImages(name, brand);
  return imgs[0] ?? null;
}
