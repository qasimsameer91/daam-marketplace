import { describe, expect, it } from "vitest";
import {
  EMPTY_GIFT,
  GIFT_MESSAGE_MAX,
  GIFT_OCCASIONS,
  GIFT_WRAP_PRICE_PKR,
  giftCardLanguage,
  giftForOrder,
  giftWrapCharge,
  hasUrdu,
  isCaseLine,
  isGiftOccasion,
  sanitizeGiftText,
  textDirection,
  validateGift,
} from "./gift";
import { GIFT_CARD_ART, GIFT_CARD_R2_BASE, giftCardBackground, giftCardUrl } from "./gift-cards";

describe("sanitizeGiftText", () => {
  it("removes control and bidi-override characters but keeps Urdu joiners", () => {
    expect(sanitizeGiftText("Eid\u0000 Mubarak\u202E!\u0007")).toBe("Eid Mubarak!");
    expect(sanitizeGiftText("می\u200Cں")).toBe("می\u200Cں");
  });
  it("tidies whitespace and blank lines", () => {
    expect(sanitizeGiftText("  Hi\t\tthere  \r\n\r\n\r\n\r\nLove,  Ali  ")).toBe(
      "Hi there\n\nLove, Ali",
    );
  });
  it("folds newlines for single-line fields", () => {
    expect(sanitizeGiftText("Ayesha\nKhan", { multiline: false })).toBe("Ayesha Khan");
  });
  it("leaves angle brackets as text (escaping happens where it is rendered)", () => {
    expect(sanitizeGiftText("<b>hi</b>")).toBe("<b>hi</b>");
  });
});

describe("Urdu detection", () => {
  it("finds Arabic-script letters", () => {
    expect(hasUrdu("عید مبارک")).toBe(true);
    expect(hasUrdu("Eid Mubarak 2027")).toBe(false);
  });
  it("uses the first strong letter for direction", () => {
    expect(textDirection("عید مبارک Ali")).toBe("rtl");
    expect(textDirection("123 Ali عید")).toBe("ltr");
    expect(textDirection("123")).toBe("ltr");
  });
  it("picks the card language from the message, then the name, then the locale", () => {
    expect(giftCardLanguage({ message: "سالگرہ مبارک ہو", recipient: "" }, "en")).toBe("ur");
    expect(giftCardLanguage({ message: "Love you", recipient: "عائشہ" }, "ur")).toBe("en");
    expect(giftCardLanguage({ message: "", recipient: "عائشہ" }, "en")).toBe("ur");
    expect(giftCardLanguage({ message: "", recipient: "" }, "ur")).toBe("ur");
    expect(giftCardLanguage({ message: "🎉", recipient: "" }, "en")).toBe("en");
  });
});

describe("validateGift / giftForOrder", () => {
  const on = { ...EMPTY_GIFT, enabled: true };
  it("is free and off by default, with prices hidden once switched on", () => {
    expect(EMPTY_GIFT.enabled).toBe(false);
    expect(EMPTY_GIFT.hidePrices).toBe(true);
    expect(GIFT_WRAP_PRICE_PKR).toBe(0);
    expect(giftWrapCharge(giftForOrder(on))).toBe(0);
    expect(giftWrapCharge(null)).toBe(0);
  });
  it("ignores everything when gift mode is off", () => {
    expect(validateGift({ ...EMPTY_GIFT, message: "x".repeat(500) })).toEqual({});
    expect(giftForOrder(EMPTY_GIFT)).toBeNull();
  });
  it("accepts an empty message and name", () => {
    expect(validateGift(on)).toEqual({});
  });
  it("flags a message over the limit, too many lines and a long name", () => {
    expect(validateGift({ ...on, message: "a".repeat(GIFT_MESSAGE_MAX + 1) })).toEqual({
      message: "tooLong",
    });
    expect(validateGift({ ...on, message: "a\nb\nc\nd\ne\nf\ng\nh\ni" })).toEqual({
      message: "tooManyLines",
    });
    expect(validateGift({ ...on, recipient: "n".repeat(41) })).toEqual({ recipient: "tooLong" });
  });
  it("cleans what goes into the order", () => {
    expect(
      giftForOrder({
        ...on,
        occasion: "eid",
        message: " Eid\u202E Mubarak ",
        recipient: "Ali\nRaza",
      }),
    ).toEqual({ occasion: "eid", message: "Eid Mubarak", recipient: "Ali Raza", hidePrices: true });
  });
  it("knows its occasions", () => {
    expect(GIFT_OCCASIONS).toEqual(["eid", "birthday", "shaadi", "just-for-you"]);
    expect(isGiftOccasion("shaadi")).toBe(true);
    expect(isGiftOccasion("valentine")).toBe(false);
  });
});

describe("isCaseLine", () => {
  it("spots leather and custom cases", () => {
    expect(isCaseLine({ id: "leather-booklet-flip-wallet" })).toBe(true);
    expect(isCaseLine({ id: "custom-case-iphone-15" })).toBe(true);
    expect(isCaseLine({ id: "x1", href: "/store/cases/leather/abc" })).toBe(true);
    expect(isCaseLine({ id: "p1", href: "/store/oppo-a6s-pro-1" })).toBe(false);
  });
});

describe("gift card manifest", () => {
  it("has an R2 key for every occasion and no artwork yet", () => {
    for (const o of GIFT_OCCASIONS) {
      expect(GIFT_CARD_ART[o].key).toBe(`cases/gift/card-${o}.png`);
      expect(giftCardBackground(o)).toBeUndefined();
    }
    expect(giftCardUrl("cases/gift/card-eid.png")).toBe(
      `${GIFT_CARD_R2_BASE}cases/gift/card-eid.png`,
    );
    expect(GIFT_CARD_R2_BASE).toBe("https://daam-photos.qzm-daam.workers.dev/");
  });
});
