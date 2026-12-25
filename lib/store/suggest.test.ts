import { describe, expect, it } from "vitest";
import { SUGGESTION_LIMIT, suggestPhones, type StoreSuggestion } from "./suggest";

const s = (id: string, name: string): StoreSuggestion => ({
  id,
  name,
  href: `/store/${id}`,
  price: 1000,
  image: "x",
  available: true,
  comingSoon: false,
});

describe("suggestPhones", () => {
  const list = Array.from({ length: 10 }, (_, i) => s(`p${i}`, `Galaxy A${i}`));

  it("returns nothing for an empty query", () => {
    expect(suggestPhones(list, "   ")).toEqual([]);
  });

  it("caps the number of rows", () => {
    expect(suggestPhones(list, "galaxy")).toHaveLength(SUGGESTION_LIMIT);
    expect(suggestPhones(list, "galaxy a3").map((x) => x.id)).toEqual(["p3"]);
  });
});
