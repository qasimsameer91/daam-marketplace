"use server";

import { z } from "zod";
import { coarsen, inPakistanBounds, type PlaceNames } from "@/lib/domain/location";
import { siteUrl } from "@/lib/site";

export type LocateResult =
  | { ok: true; data: PlaceNames }
  | { ok: false; error: "invalid" | "not_pakistan" | "not_configured" | "lookup_failed" };

const coordsSchema = z.object({
  lat: z.number().finite().min(-90).max(90),
  lon: z.number().finite().min(-180).max(180),
});

const geoapifyResult = z.object({
  results: z
    .array(
      z
        .object({
          country_code: z.string().nullish(),
          city: z.string().nullish(),
          town: z.string().nullish(),
          village: z.string().nullish(),
          county: z.string().nullish(),
          state_district: z.string().nullish(),
          district: z.string().nullish(),
          suburb: z.string().nullish(),
          quarter: z.string().nullish(),
          neighbourhood: z.string().nullish(),
        })
        .passthrough(),
    )
    .default([]),
});

/**
 * "Use my location": turn the browser's coordinates into place names (city, area) with Geoapify.
 * Coordinates are rounded to about 1 km before the lookup and are never stored, logged or returned;
 * only names come back, and the client matches them to Pakfon's city/area list.
 */
export async function locatePlace(input: unknown): Promise<LocateResult> {
  const parsed = coordsSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "invalid" };
  const { lat, lon } = parsed.data;
  if (!inPakistanBounds(lat, lon)) return { ok: false, error: "not_pakistan" };

  const key = process.env.NEXT_PUBLIC_GEOAPIFY_KEY;
  if (!key) return { ok: false, error: "not_configured" };

  const url = new URL("https://api.geoapify.com/v1/geocode/reverse");
  url.searchParams.set("lat", String(coarsen(lat)));
  url.searchParams.set("lon", String(coarsen(lon)));
  url.searchParams.set("format", "json");
  url.searchParams.set("lang", "en");
  url.searchParams.set("apiKey", key);

  try {
    const response = await fetch(url, {
      // The key may be restricted to pakfon.com; say where the request is for.
      headers: { Referer: `${siteUrl()}/`, Accept: "application/json" },
      cache: "no-store",
      signal: AbortSignal.timeout(6000),
    });
    if (!response.ok) return { ok: false, error: "lookup_failed" };
    const body = geoapifyResult.safeParse(await response.json());
    const first = body.success ? body.data.results[0] : undefined;
    if (!first) return { ok: false, error: "lookup_failed" };
    return {
      ok: true,
      data: {
        countryCode: first.country_code ?? null,
        city: first.city ?? null,
        town: first.town ?? null,
        village: first.village ?? null,
        county: first.county ?? null,
        stateDistrict: first.state_district ?? null,
        district: first.district ?? null,
        suburb: first.suburb ?? null,
        quarter: first.quarter ?? null,
        neighbourhood: first.neighbourhood ?? null,
      },
    };
  } catch {
    return { ok: false, error: "lookup_failed" };
  }
}
