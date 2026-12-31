/**
 * "Use my location": match a reverse-geocoded place (Geoapify) to Pakfon's own city/area list.
 * Pure and unit-tested. Only the matched city/area slugs leave this module; coordinates are never
 * kept (see lib/location/locate.ts).
 */

/** The place names a reverse geocoder returns that can name a city or an area. */
export type PlaceNames = {
  countryCode?: string | null;
  city?: string | null;
  town?: string | null;
  village?: string | null;
  county?: string | null;
  stateDistrict?: string | null;
  district?: string | null;
  suburb?: string | null;
  quarter?: string | null;
  neighbourhood?: string | null;
};

export type LocCity = { slug: string; nameEn: string };
export type LocArea = { slug: string; citySlug: string; nameEn: string };

export type LocationMatch =
  | { ok: true; citySlug: string; areaSlug: string | null }
  | { ok: false; error: "not_pakistan" | "no_match" };

/** Rough box around Pakistan (incl. AJK and Gilgit-Baltistan). Anything outside is not looked up. */
export const PK_BOUNDS = { minLat: 23.5, maxLat: 37.2, minLon: 60.8, maxLon: 77.9 } as const;

export function inPakistanBounds(lat: number, lon: number): boolean {
  return (
    lat >= PK_BOUNDS.minLat &&
    lat <= PK_BOUNDS.maxLat &&
    lon >= PK_BOUNDS.minLon &&
    lon <= PK_BOUNDS.maxLon
  );
}

/** About 1 km: enough to name the city and area, too coarse to point at a house. */
export function coarsen(value: number): number {
  return Math.round(value * 100) / 100;
}

/** "Mandi Bahāuddīn" → "mandibahauddin"; "Mirpur (AJK)" → "mirpur"; "DHA Defence" → "dhadefence". */
export function normalizePlace(name: string): string {
  return name
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\(.*?\)/g, "")
    .replace(/\b(city|district|tehsil|cantonment)\b/g, "")
    .replace(/[^a-z0-9]/g, "");
}

function samePlace(a: string, b: string): boolean {
  const x = normalizePlace(a);
  const y = normalizePlace(b);
  if (!x || !y) return false;
  if (x === y) return true;
  // "Lahore Cantt" vs "Lahore Cantonment", "Johar Town" vs "Johar Town Block A": allow a clear prefix.
  const [short, long] = x.length <= y.length ? [x, y] : [y, x];
  return short.length >= 5 && long.startsWith(short);
}

/** Match the geocoded place to one of our cities (and, if possible, one of its areas). */
export function matchLocation(
  place: PlaceNames,
  cities: readonly LocCity[],
  areas: readonly LocArea[],
): LocationMatch {
  if ((place.countryCode ?? "").toLowerCase() !== "pk") return { ok: false, error: "not_pakistan" };

  const cityNames = [place.city, place.town, place.county, place.stateDistrict, place.village];
  let city: LocCity | undefined;
  for (const candidate of cityNames) {
    if (!candidate) continue;
    city = cities.find((c) => samePlace(c.nameEn, candidate) || samePlace(c.slug, candidate));
    if (city) break;
  }
  if (!city) return { ok: false, error: "no_match" };

  const areaNames = [place.suburb, place.district, place.quarter, place.neighbourhood];
  const cityAreas = areas.filter((a) => a.citySlug === city.slug);
  let areaSlug: string | null = null;
  for (const candidate of areaNames) {
    if (!candidate) continue;
    const area = cityAreas.find(
      (a) => samePlace(a.nameEn, candidate) || samePlace(a.slug, candidate),
    );
    if (area) {
      areaSlug = area.slug;
      break;
    }
  }
  return { ok: true, citySlug: city.slug, areaSlug };
}
