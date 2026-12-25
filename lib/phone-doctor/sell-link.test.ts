import { describe, expect, it } from "vitest";
import { parseSellPrefill, sellHref } from "./sell-link";

const MODELS = [
  {
    slug: "galaxy-s23",
    brandSlug: "samsung",
    variants: [
      { ramGb: 8, storageGb: 128 },
      { ramGb: 8, storageGb: 256 },
    ],
  },
  {
    slug: "redmi-x",
    brandSlug: "redmi",
    variants: [
      { ramGb: 4, storageGb: 128 },
      { ramGb: 6, storageGb: 128 },
    ],
  },
  { slug: "solo", brandSlug: "nokia", variants: [{ ramGb: null, storageGb: 64 }] },
];
const q = (s: string) => new URLSearchParams(s);

describe("sell hand-off", () => {
  it("builds the sell link", () => {
    expect(sellHref(null, null)).toBe("/sell");
    expect(sellHref("galaxy-s23", null)).toBe("/sell?model=galaxy-s23");
    expect(sellHref("galaxy-s23", 256)).toBe("/sell?model=galaxy-s23&storage=256");
  });

  it("prefills a known model and variant", () => {
    expect(parseSellPrefill(q("model=galaxy-s23&storage=256"), MODELS)).toEqual({
      brandSlug: "samsung",
      modelSlug: "galaxy-s23",
      storageGb: 256,
      ramGb: 8,
    });
  });

  it("leaves the variant open when it is unknown or ambiguous", () => {
    expect(parseSellPrefill(q("model=galaxy-s23&storage=999"), MODELS)?.storageGb).toBeNull();
    expect(parseSellPrefill(q("model=redmi-x&storage=128"), MODELS)?.storageGb).toBeNull();
    expect(parseSellPrefill(q("model=solo"), MODELS)).toMatchObject({ storageGb: 64, ramGb: null });
  });

  it("ignores unknown models", () => {
    expect(parseSellPrefill(q("model=nope"), MODELS)).toBeNull();
    expect(parseSellPrefill(q(""), MODELS)).toBeNull();
  });
});
