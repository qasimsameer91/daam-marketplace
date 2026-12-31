import { describe, expect, it } from "vitest";
import {
  COUPLE_DESIGNS,
  coupleDesignId,
  coupleDesignKey,
  coupleDesignUrl,
  isCoupleDesign,
  readyCoupleDesigns,
  type CoupleDesign,
} from "./case-couple-designs";
import { customCasePrice } from "./case-price";

const design: CoupleDesign = { nn: 3, slug: "sunset-beach", width: 3000, height: 2600, gapPx: 120 };

describe("couple design manifest", () => {
  it("is empty until Muse delivers (the studio hides the row)", () => {
    expect(COUPLE_DESIGNS).toEqual([]);
    expect(readyCoupleDesigns()).toEqual([]);
  });

  it("builds the R2 key and URL", () => {
    expect(coupleDesignKey(design)).toBe("cases/couple/03-sunset-beach.png");
    expect(coupleDesignKey({ nn: 12, slug: "x" })).toBe("cases/couple/12-x.png");
    expect(coupleDesignUrl(design)).toBe(
      "https://daam-photos.qzm-daam.workers.dev/cases/couple/03-sunset-beach.png",
    );
    expect(coupleDesignId(design)).toBe("03-sunset-beach");
  });

  it("keeps only well-formed entries", () => {
    expect(isCoupleDesign(design)).toBe(true);
    expect(isCoupleDesign({ ...design, slug: "Bad Slug" })).toBe(false);
    expect(isCoupleDesign({ ...design, nn: 0 })).toBe(false);
    expect(isCoupleDesign({ ...design, gapPx: 3000 })).toBe(false);
    expect(readyCoupleDesigns([design, { ...design, slug: "" }])).toEqual([design]);
  });
});

describe("customCasePrice", () => {
  it("has no price until the owner sets one", () => {
    expect(customCasePrice("glossy-hard")).toBeNull();
  });

  it("reads a set integer price", () => {
    expect(customCasePrice("glossy-hard", { "glossy-hard": 1500 })).toBe(1500);
    expect(customCasePrice("glossy-hard", { "glossy-hard": 15.5 })).toBeNull();
    expect(customCasePrice("glossy-hard", { "glossy-hard": 0 })).toBeNull();
  });
});
