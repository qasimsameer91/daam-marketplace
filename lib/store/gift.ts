/**
 * Daam Store gift mode: a buyer can mark any order as a gift, pick an occasion, write a short
 * card message (Urdu or English) and keep prices out of the parcel. Pure logic only, so the
 * checkout, the order page and the printable card all agree on the same rules.
 *
 * Messages are plain text. They are cleaned here (control and bidi-override characters out,
 * whitespace tidied) and always rendered as text (React) or escaped (SVG), never as HTML.
 */

export const GIFT_OCCASIONS = ["eid", "birthday", "shaadi", "just-for-you"] as const;
export type GiftOccasion = (typeof GIFT_OCCASIONS)[number];

/** Card message length (UTF-16 units, the same count the textarea's maxLength uses). */
export const GIFT_MESSAGE_MAX = 200;
/** Recipient name shown on the card. */
export const GIFT_RECIPIENT_MAX = 40;
/** Most lines a card message keeps (blank lines included). */
export const GIFT_MESSAGE_MAX_LINES = 8;

/**
 * Gift packing charge in PKR. 0 = gift mode is free. The OWNER decides this price; until they
 * set one, nothing is added to the order total.
 */
export const GIFT_WRAP_PRICE_PKR = 0;

export interface GiftDetails {
  occasion: GiftOccasion;
  /** Card message, plain text, may be empty. */
  message: string;
  /** Recipient name for the card, may be empty. */
  recipient: string;
  /** Leave prices (invoice, price tags) out of the parcel. */
  hidePrices: boolean;
}

export interface GiftState extends GiftDetails {
  enabled: boolean;
}

export const EMPTY_GIFT: GiftState = {
  enabled: false,
  occasion: "just-for-you",
  message: "",
  recipient: "",
  hidePrices: true,
};

export type GiftField = "message" | "recipient";
export type GiftErrors = Partial<Record<GiftField, "tooLong" | "tooManyLines">>;

export function isGiftOccasion(value: unknown): value is GiftOccasion {
  return typeof value === "string" && (GIFT_OCCASIONS as readonly string[]).includes(value);
}

// C0/C1 controls (newline handled separately), DEL, bidi embeddings/overrides/isolates, BOM,
// line/paragraph separators and non-characters. ZWNJ/ZWJ (used in Urdu) are kept.

const UNSAFE_CHARS =
  /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F\u202A-\u202E\u2066-\u2069\u2028\u2029\uFEFF\uFFFE\uFFFF]/g;

/**
 * Clean a card message or name typed by the buyer: NFC, no control or bidi-override characters,
 * tabs to spaces, runs of spaces collapsed, at most one blank line in a row, trimmed.
 * `multiline: false` folds newlines into spaces (for the recipient name).
 */
export function sanitizeGiftText(raw: string, { multiline = true } = {}): string {
  let text = raw.normalize("NFC").replace(/\r\n?/g, "\n").replace(/\t/g, " ");
  text = text.replace(UNSAFE_CHARS, "");
  if (!multiline) text = text.replace(/\n+/g, " ");
  text = text
    .split("\n")
    .map((line) => line.replace(/ {2,}/g, " ").trim())
    .join("\n")
    .replace(/\n{3,}/g, "\n\n");
  return text.trim();
}

/** Arabic-script letters (Urdu, incl. presentation forms). */
const ARABIC_SCRIPT = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFC]/;
const LATIN_LETTER = /[A-Za-z\u00C0-\u024F]/;

/** True when the text contains Urdu (Arabic-script) letters. */
export function hasUrdu(text: string): boolean {
  return ARABIC_SCRIPT.test(text);
}

/** Direction by the first strong letter, like `dir="auto"`: Urdu → rtl, otherwise ltr. */
export function textDirection(text: string): "rtl" | "ltr" {
  for (const ch of text) {
    if (ARABIC_SCRIPT.test(ch)) return "rtl";
    if (LATIN_LETTER.test(ch)) return "ltr";
  }
  return "ltr";
}

/**
 * Language the printed card is written in: Urdu when the message (or, without a message, the
 * recipient name) is written in Urdu; English when it is written in English; otherwise the
 * buyer's site language.
 */
export function giftCardLanguage(
  gift: Pick<GiftDetails, "message" | "recipient">,
  locale: string,
): "en" | "ur" {
  const sample = gift.message.trim() || gift.recipient.trim();
  if (sample) {
    if (hasUrdu(sample)) return textDirection(sample) === "rtl" ? "ur" : "en";
    if (LATIN_LETTER.test(sample)) return "en";
  }
  return locale === "ur" ? "ur" : "en";
}

export function validateGift(gift: GiftState): GiftErrors {
  if (!gift.enabled) return {};
  const e: GiftErrors = {};
  const message = sanitizeGiftText(gift.message);
  if (message.length > GIFT_MESSAGE_MAX) e.message = "tooLong";
  else if (message.split("\n").length > GIFT_MESSAGE_MAX_LINES) e.message = "tooManyLines";
  if (sanitizeGiftText(gift.recipient, { multiline: false }).length > GIFT_RECIPIENT_MAX) {
    e.recipient = "tooLong";
  }
  return e;
}

/** The gift part of an order: null when gift mode is off, cleaned details when it is on. */
export function giftForOrder(gift: GiftState): GiftDetails | null {
  if (!gift.enabled) return null;
  return {
    occasion: isGiftOccasion(gift.occasion) ? gift.occasion : EMPTY_GIFT.occasion,
    message: sanitizeGiftText(gift.message).slice(0, GIFT_MESSAGE_MAX),
    recipient: sanitizeGiftText(gift.recipient, { multiline: false }).slice(0, GIFT_RECIPIENT_MAX),
    hidePrices: gift.hidePrices,
  };
}

/** Gift packing charge for an order (0 while the owner hasn't set a price). */
export function giftWrapCharge(gift: GiftDetails | null): number {
  return gift ? GIFT_WRAP_PRICE_PKR : 0;
}

/**
 * Cart lines that are phone cases (leather cases today, custom printed cases later). The gift
 * option is highlighted when the cart has one: cases are the store's most-gifted item.
 */
export function isCaseLine(item: { id: string; href?: string }): boolean {
  return (
    /^(leather|case|custom-case)-/.test(item.id) ||
    (typeof item.href === "string" && /\/store\/cases(\/|$)/.test(item.href))
  );
}
