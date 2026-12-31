import { describe, expect, it } from "vitest";
import {
  MAX_FAVOURITES,
  favouriteHref,
  isFavourite,
  sanitizeFavourites,
  toggleFavourite,
} from "./favourites";

const now = new Date("2026-12-31T10:00:00Z");
const phone = {
  kind: "phone" as const,
  id: "apple-iphone-17-box-d1",
  name: "iPhone 17",
  pricePkr: 300000,
  image: null,
};

describe("favourites", () => {
  it("toggles on and off, newest first", () => {
    const a = toggleFavourite([], phone, now);
    expect(isFavourite(a, "phone", phone.id)).toBe(true);
    const b = toggleFavourite(a, { ...phone, id: "x" }, now);
    expect(b[0]!.id).toBe("x");
    expect(toggleFavourite(b, phone, now).some((f) => f.id === phone.id)).toBe(false);
  });

  it("caps the list", () => {
    let list = sanitizeFavourites([]);
    for (let i = 0; i < MAX_FAVOURITES + 5; i++)
      list = toggleFavourite(list, { ...phone, id: `p${i}` }, now);
    expect(list).toHaveLength(MAX_FAVOURITES);
  });

  it("drops corrupt or duplicate stored entries", () => {
    const ok = { ...phone, savedAt: now.toISOString() };
    expect(sanitizeFavourites([ok, ok, { kind: "car" }, null, "x"])).toEqual([ok]);
    expect(sanitizeFavourites("nope")).toEqual([]);
  });

  it("links to the right screen", () => {
    expect(favouriteHref({ kind: "listing", id: "a-b" })).toBe("/listing/a-b");
    expect(favouriteHref({ kind: "part", id: "rtx" })).toBe("/part/rtx");
  });
});
