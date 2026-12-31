import { describe, expect, it } from "vitest";
import { coarsen, inPakistanBounds, matchLocation, normalizePlace } from "./location";

const cities = [
  { slug: "lahore", nameEn: "Lahore" },
  { slug: "mandi-bahauddin", nameEn: "Mandi Bahauddin" },
  { slug: "mirpur-ajk", nameEn: "Mirpur (AJK)" },
  { slug: "islamabad", nameEn: "Islamabad" },
];
const areas = [
  { slug: "gulberg", citySlug: "lahore", nameEn: "Gulberg" },
  { slug: "lahore-cantt", citySlug: "lahore", nameEn: "Lahore Cantt" },
  { slug: "johar-town", citySlug: "lahore", nameEn: "Johar Town" },
];

describe("normalizePlace", () => {
  it("drops accents, brackets, spaces and filler words", () => {
    expect(normalizePlace("Mandi Bahāuddīn")).toBe("mandibahauddin");
    expect(normalizePlace("Mirpur (AJK)")).toBe("mirpur");
    expect(normalizePlace("Lahore District")).toBe("lahore");
  });
});

describe("matchLocation", () => {
  it("matches city and area", () => {
    expect(
      matchLocation({ countryCode: "pk", city: "Lahore", suburb: "Gulberg III" }, cities, areas),
    ).toEqual({ ok: true, citySlug: "lahore", areaSlug: "gulberg" });
  });

  it("matches a city written with accents and no area", () => {
    expect(matchLocation({ countryCode: "PK", city: "Mandi Bahāuddīn" }, cities, areas)).toEqual({
      ok: true,
      citySlug: "mandi-bahauddin",
      areaSlug: null,
    });
  });

  it("falls back to county when city is missing", () => {
    expect(
      matchLocation(
        { countryCode: "pk", county: "Lahore District", district: "Johar Town" },
        cities,
        areas,
      ),
    ).toEqual({ ok: true, citySlug: "lahore", areaSlug: "johar-town" });
  });

  it("matches a city with a bracketed name", () => {
    expect(matchLocation({ countryCode: "pk", city: "Mirpur" }, cities, areas)).toMatchObject({
      ok: true,
      citySlug: "mirpur-ajk",
    });
  });

  it("only looks for areas inside the matched city", () => {
    expect(
      matchLocation({ countryCode: "pk", city: "Islamabad", suburb: "Gulberg" }, cities, areas),
    ).toEqual({ ok: true, citySlug: "islamabad", areaSlug: null });
  });

  it("refuses places outside Pakistan and unknown cities", () => {
    expect(matchLocation({ countryCode: "ae", city: "Dubai" }, cities, areas)).toEqual({
      ok: false,
      error: "not_pakistan",
    });
    expect(matchLocation({ countryCode: "pk", city: "Chiniot" }, cities, areas)).toEqual({
      ok: false,
      error: "no_match",
    });
  });

  it("does not treat a short name as a prefix match", () => {
    expect(matchLocation({ countryCode: "pk", city: "Lah" }, cities, areas)).toEqual({
      ok: false,
      error: "no_match",
    });
  });
});

describe("bounds and coarsening", () => {
  it("knows Pakistan roughly", () => {
    expect(inPakistanBounds(31.52, 74.35)).toBe(true);
    expect(inPakistanBounds(25.2, 55.27)).toBe(false);
  });
  it("rounds to about 1 km", () => {
    expect(coarsen(31.520371)).toBe(31.52);
    expect(coarsen(74.358749)).toBe(74.36);
  });
});
