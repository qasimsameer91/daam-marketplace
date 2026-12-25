import { describe, expect, it } from "vitest";
import { pickHotPhones } from "./hot";

const p = (id: string, price: number, available = true, image: string | null = "x") => ({
  id,
  slug: `s-${id}`,
  price,
  available,
  image,
});

describe("pickHotPhones", () => {
  const phones = [
    p("a", 100),
    p("b", 300),
    p("c", 200, false),
    p("d", 500, true, null),
    p("e", 50),
  ];

  it("puts trending in-stock phones with photos first, then tops up by price", () => {
    expect(pickHotPhones(phones, ["s-e", "s-c", "s-d", "s-e"], 4).map((x) => x.id)).toEqual([
      "e",
      "b",
      "a",
    ]);
  });

  it("respects the limit", () => {
    expect(pickHotPhones(phones, [], 1).map((x) => x.id)).toEqual(["b"]);
  });
});
