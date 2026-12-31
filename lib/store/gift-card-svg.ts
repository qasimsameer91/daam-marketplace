import { brandColors } from "@/lib/design/tokens";
import { GIFT_CARD_R2_BASE } from "./gift-cards";
import { hasUrdu, textDirection } from "./gift";

/**
 * Printable gift card: one A6 panel (105 × 148 mm, portrait) as a standalone SVG string, in
 * millimetres. Pure: the caller passes the already-translated words; every piece of buyer text
 * is escaped here. Urdu lines use Noto Nastaliq Urdu, right-to-left. Colours come from the
 * brand tokens (plum ink, lime accent behind ink, never lime text).
 */

export const GIFT_CARD_WIDTH_MM = 105;
export const GIFT_CARD_HEIGHT_MM = 148;

export interface GiftCardSvgInput {
  /** Occasion greeting, e.g. "Eid Mubarak" / "عید مبارک". */
  title: string;
  /** Recipient line, e.g. "For Ayesha" (empty = no line). */
  recipientLine?: string;
  /** Card message, plain text with optional newlines. */
  message?: string;
  /** Small footer line, e.g. "Daam · Sahi phone. Sahi daam." */
  footer?: string;
  /** Optional background artwork (https only; anything else is ignored). */
  background?: string;
}

// Characters XML 1.0 does not allow at all.

const XML_INVALID = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]/g;

/** Escape text for an SVG/XML text node or a double-quoted attribute. */
export function escapeXml(value: string): string {
  return value
    .replace(XML_INVALID, "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

/** Only plain https URLs on the Daam R2 host may be a card background. */
export function safeBackgroundUrl(url: string | undefined): string | null {
  if (!url) return null;
  try {
    const u = new URL(url);
    const base = new URL(GIFT_CARD_R2_BASE);
    if (u.protocol !== "https:" || u.host !== base.host || u.username || u.password) return null;
    return u.toString();
  } catch {
    return null;
  }
}

/**
 * Break text into lines of at most `maxChars` characters (word wrap; very long words are cut),
 * keeping the buyer's own line breaks. More than `maxLines` lines → the last one ends with "…".
 */
export function wrapCardText(text: string, maxChars: number, maxLines: number): string[] {
  const out: string[] = [];
  for (const para of text.split("\n")) {
    const words = para.split(/\s+/).filter(Boolean);
    if (words.length === 0) {
      out.push("");
      continue;
    }
    let line = "";
    for (let word of words) {
      while ([...word].length > maxChars) {
        if (line) {
          out.push(line);
          line = "";
        }
        const chars = [...word];
        out.push(chars.slice(0, maxChars).join(""));
        word = chars.slice(maxChars).join("");
      }
      if (!word) continue;
      const next = line ? `${line} ${word}` : word;
      if ([...next].length > maxChars) {
        out.push(line);
        line = word;
      } else {
        line = next;
      }
    }
    if (line) out.push(line);
  }
  while (out.length > 0 && out[out.length - 1] === "") out.pop();
  if (out.length <= maxLines) return out;
  const kept = out.slice(0, maxLines);
  const last = [...(kept[maxLines - 1] ?? "")];
  kept[maxLines - 1] = `${last.slice(0, Math.max(0, maxChars - 1)).join("")}…`;
  return kept;
}

const LATIN_FONT = "'Geist', 'Helvetica Neue', Arial, sans-serif";
const URDU_FONT = "'Noto Nastaliq Urdu', 'Jameel Noori Nastaleeq', serif";
const URDU_FONT_IMPORT =
  "https://fonts.googleapis.com/css2?family=Noto+Nastaliq+Urdu:wght@400;600&amp;display=swap";

function textAttrs(text: string): string {
  if (hasUrdu(text)) {
    const dir = textDirection(text);
    return `font-family="${URDU_FONT}" direction="${dir}" xml:lang="ur"${dir === "rtl" ? ' unicode-bidi="embed"' : ""}`;
  }
  return `font-family="${LATIN_FONT}" direction="ltr"`;
}

export function buildGiftCardSvg(input: GiftCardSvgInput): string {
  const W = GIFT_CARD_WIDTH_MM;
  const H = GIFT_CARD_HEIGHT_MM;
  const cx = W / 2;
  const ink = brandColors.plum;
  const lime = brandColors.lime;
  const paper = brandColors.paper;
  const slate = brandColors.slate;
  const title = input.title.trim();
  const recipient = (input.recipientLine ?? "").trim();
  const message = (input.message ?? "").trim();
  const footer = (input.footer ?? "").trim();
  const bg = safeBackgroundUrl(input.background);
  const anyUrdu = [title, recipient, message].some(hasUrdu);

  const parts: string[] = [];
  parts.push(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${W}mm" height="${H}mm" viewBox="0 0 ${W} ${H}">`,
  );
  if (anyUrdu) parts.push(`<style>@import url("${URDU_FONT_IMPORT}");</style>`);
  parts.push(`<rect width="${W}" height="${H}" fill="${paper}"/>`);
  if (bg) {
    parts.push(
      `<image href="${escapeXml(bg)}" x="0" y="0" width="${W}" height="${H}" preserveAspectRatio="xMidYMid slice"/>`,
    );
  }
  // Inner frame.
  parts.push(
    `<rect x="6" y="6" width="${W - 12}" height="${H - 12}" rx="3.5" fill="none" stroke="${ink}" stroke-width="0.4"/>`,
  );
  // Brand motif: a lime price tag with a clipped corner, ink mark on it.
  parts.push(
    `<path d="M${cx - 11} 14 H${cx + 8} L${cx + 11} 17 V22 H${cx - 11} Z" fill="${lime}"/>`,
    `<text x="${cx}" y="19.6" text-anchor="middle" font-family="${LATIN_FONT}" font-size="3.6" font-weight="700" fill="${ink}" letter-spacing="0.4">daam</text>`,
  );

  // Title.
  const titleUrdu = hasUrdu(title);
  const titleSize = titleUrdu ? 8.5 : 9;
  const titleLines = wrapCardText(title, titleUrdu ? 16 : 18, 2);
  const titleLead = titleUrdu ? 14 : 10.5;
  let y = titleUrdu ? 44 : 42;
  for (const line of titleLines) {
    parts.push(
      `<text x="${cx}" y="${y}" text-anchor="middle" ${textAttrs(line)} font-size="${titleSize}" font-weight="600" fill="${ink}">${escapeXml(line)}</text>`,
    );
    y += titleLead;
  }
  // Lime accent bar under the title.
  const barY = y - titleLead + (titleUrdu ? 7 : 5);
  parts.push(`<rect x="${cx - 12}" y="${barY}" width="24" height="1.4" rx="0.7" fill="${lime}"/>`);
  y = barY + 11;

  if (recipient) {
    const recUrdu = hasUrdu(recipient);
    const line = wrapCardText(recipient, 34, 1)[0] ?? "";
    parts.push(
      `<text x="${cx}" y="${y}" text-anchor="middle" ${textAttrs(line)} font-size="${recUrdu ? 5.2 : 5}" font-weight="600" fill="${ink}">${escapeXml(line)}</text>`,
    );
    y += recUrdu ? 12 : 10;
  }

  if (message) {
    const msgUrdu = hasUrdu(message);
    const size = msgUrdu ? 4.6 : 4.4;
    const lead = msgUrdu ? 9.6 : 6.6;
    const room = Math.max(1, Math.floor((H - 26 - y) / lead) + 1);
    const lines = wrapCardText(message, msgUrdu ? 30 : 36, Math.min(room, msgUrdu ? 7 : 10));
    for (const line of lines) {
      if (line) {
        parts.push(
          `<text x="${cx}" y="${y}" text-anchor="middle" ${textAttrs(line)} font-size="${size}" fill="${ink}">${escapeXml(line)}</text>`,
        );
      }
      y += lead;
    }
  }

  if (footer) {
    parts.push(
      `<text x="${cx}" y="${H - 12}" text-anchor="middle" ${textAttrs(footer)} font-size="2.8" fill="${slate}">${escapeXml(footer)}</text>`,
    );
  }
  parts.push("</svg>");
  return parts.join("\n");
}

/** File name for the downloaded card. */
export function giftCardFileName(occasion: string): string {
  return `daam-gift-card-${occasion.replace(/[^a-z0-9-]/gi, "")}.svg`;
}
