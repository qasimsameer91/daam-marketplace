/**
 * Calligraphy names on the custom case: the customer types a name (Urdu / Arabic or English),
 * picks a calligraphy style and a foil finish, and the name is drawn in that style with a
 * metallic foil look (components/store/case-render.ts).
 *
 * Pure data and logic only: script detection, which styles fit the name, how long a name may
 * be, the foil colours and the swatch picture manifest. The fonts themselves are loaded on
 * demand by components/store/case-calligraphy-fonts.ts (Google Fonts, OFL, via next/font).
 *
 * No prices here: calligraphy is a way of putting the name on the case, so it costs whatever
 * the name option costs.
 */

import type { CaseMaterial } from "@/lib/store/case-materials";

/** Which writing system a style draws. */
export type CalligraphyScript = "arabic" | "latin";

/** Script of what the customer typed: one script, both, or no letters yet. */
export type DetectedScript = CalligraphyScript | "mixed" | "none";

export const CALLIGRAPHY_FINISHES = ["gold", "silver"] as const;
export type CalligraphyFinish = (typeof CALLIGRAPHY_FINISHES)[number];

export const CALLIGRAPHY_STYLE_IDS = [
  "nastaliq",
  "gulzar",
  "naskh",
  "ruqah",
  "kufi",
  "lateef",
  "script",
  "pinyon",
  "monogram",
  "minimal",
] as const;
export type CalligraphyStyleId = (typeof CALLIGRAPHY_STYLE_IDS)[number];

export interface CalligraphyStyle {
  id: CalligraphyStyleId;
  /** Two-digit order number, used in the R2 swatch key (cases/calligraphy/<NN>-<id>/). */
  nn: string;
  script: CalligraphyScript;
  /** The Google Fonts family (checked against next/font's Google font list). */
  family: string;
  /** Weight drawn on the case. */
  weight: number;
  /**
   * Size relative to the plain name: tall Nastaliq and the long-tailed scripts need less, so
   * every style sits on the case at about the same visual size.
   */
  scale: number;
  /** Letters the font has no glyph for (checked against the font file); names using them skip it. */
  missing: string;
  /** next-intl key under CaseStudio. */
  labelKey: `calligraphy.styles.${CalligraphyStyleId}`;
}

const style = (
  id: CalligraphyStyleId,
  nn: string,
  script: CalligraphyScript,
  family: string,
  weight: number,
  scale: number,
  missing = "",
): CalligraphyStyle => ({
  id,
  nn,
  script,
  family,
  weight,
  scale,
  missing,
  labelKey: `calligraphy.styles.${id}`,
});

/**
 * Every style, in picker order. Glyph coverage was checked on the Google Fonts files
 * (2026-12-31): all Arabic-script fonts have the Urdu letters ٹ ڈ ڑ ں ے ھ ہ ک گ ی پ چ ژ and
 * Urdu digits; Aref Ruqaa lacks ۂ and ۃ.
 */
export const CALLIGRAPHY_STYLES: readonly CalligraphyStyle[] = [
  style("nastaliq", "01", "arabic", "Noto Nastaliq Urdu", 700, 1),
  style("gulzar", "02", "arabic", "Gulzar", 400, 1),
  style("naskh", "03", "arabic", "Amiri", 700, 1),
  style("ruqah", "04", "arabic", "Aref Ruqaa", 700, 1, "ۂۃ"),
  style("kufi", "05", "arabic", "Reem Kufi", 700, 0.95),
  style("lateef", "06", "arabic", "Lateef", 700, 1.15),
  style("script", "07", "latin", "Great Vibes", 400, 1.25),
  style("pinyon", "08", "latin", "Pinyon Script", 400, 1.1),
  style("monogram", "09", "latin", "Playfair Display", 700, 1),
  style("minimal", "10", "latin", "Geist", 600, 0.95),
];

export function calligraphyStyle(id: CalligraphyStyleId): CalligraphyStyle {
  return CALLIGRAPHY_STYLES.find((s) => s.id === id)!;
}

/** Arabic-script letters (Arabic, Urdu, Persian, presentation forms); not Arabic digits. */
const ARABIC_LETTER = /^(?=\p{L})\p{Script=Arabic}$/u;
const LATIN_LETTER = /^(?=\p{L})\p{Script=Latin}$/u;

/** Which script the name is written in, from its letters (digits and spaces don't count). */
export function detectScript(text: string): DetectedScript {
  let arabic = false;
  let latin = false;
  for (const ch of text) {
    if (ARABIC_LETTER.test(ch)) arabic = true;
    else if (LATIN_LETTER.test(ch)) latin = true;
  }
  if (arabic && latin) return "mixed";
  if (arabic) return "arabic";
  if (latin) return "latin";
  return "none";
}

/**
 * The style script for a name: anything with Arabic-script letters gets the Arabic-script styles
 * (they also carry Latin letters, the Latin scripts carry no Arabic); a name with no letters yet
 * follows the page language.
 */
export function scriptFor(
  detected: DetectedScript,
  fallback: CalligraphyScript,
): CalligraphyScript {
  if (detected === "arabic" || detected === "mixed") return "arabic";
  if (detected === "latin") return "latin";
  return fallback;
}

/** Styles that can draw this name: the right script, and a glyph for every letter in it. */
export function stylesFor(
  text: string,
  fallback: CalligraphyScript,
  styles: readonly CalligraphyStyle[] = CALLIGRAPHY_STYLES,
): CalligraphyStyle[] {
  const script = scriptFor(detectScript(text), fallback);
  return styles.filter(
    (s) => s.script === script && ![...s.missing].some((ch) => text.includes(ch)),
  );
}

/** Keep the chosen style when it still fits the name; otherwise the first one that does. */
export function fitStyle(
  current: CalligraphyStyleId,
  text: string,
  fallback: CalligraphyScript,
): CalligraphyStyleId {
  const fits = stylesFor(text, fallback);
  return fits.some((s) => s.id === current) ? current : (fits[0]?.id ?? current);
}

/** Most letters a calligraphy name may have (vowel marks don't count). */
export const CALLIGRAPHY_MAX_LETTERS = 20;

/**
 * Letters in the name, as the customer sees them: Arabic vowel marks (zer, zabar, pesh…) and
 * joiners ride on a letter and aren't counted.
 */
export function letterCount(text: string): number {
  let n = 0;
  for (const ch of text.trim()) {
    if (/\p{M}/u.test(ch) || ch === "\u200C" || ch === "\u200D") continue;
    n++;
  }
  return n;
}

/** The letter limit for this material: the calligraphy limit or the material's, whichever is less. */
export function calligraphyMaxLetters(material: Pick<CaseMaterial, "maxText">): number {
  return Math.min(CALLIGRAPHY_MAX_LETTERS, material.maxText);
}

/**
 * The name as it can be stamped: letters, vowel marks, digits, spaces, joiners and a few name
 * marks (. ' ’ - &); anything else (emoji, symbols, line breaks) is dropped and spaces are
 * collapsed. Cut to `max` letters (vowel marks kept with their letter).
 */
export function cleanCalligraphyName(raw: string, max = CALLIGRAPHY_MAX_LETTERS): string {
  const kept = raw
    .replace(/\s+/gu, " ")
    .replace(/[^\p{L}\p{M}\p{N}\u200C\u200D .'’&-]/gu, "")
    .replace(/ {2,}/gu, " ")
    .replace(/^ /u, "");
  let out = "";
  let n = 0;
  for (const ch of kept) {
    const counts = !(/\p{M}/u.test(ch) || ch === "\u200C" || ch === "\u200D");
    if (counts && n >= max) break;
    if (counts) n++;
    out += ch;
  }
  return out;
}

/** Below this size (share of the case width) a calligraphy name is hard to read on the case. */
export const CALLIGRAPHY_MIN_SIZE = 0.075;
/** A name drawn at less than this share of the asked-for size looks too small for the case. */
export const CALLIGRAPHY_MIN_SHARE = 0.6;
/** Share of the case width the name may take. */
export const CALLIGRAPHY_WIDTH = 0.82;

/**
 * Font size that fits the name across the case. Calligraphy is never squeezed sideways and never
 * runs off the case: the whole name is drawn smaller instead. `measured` is the name's width drawn
 * at `refSize`. `tooLong` is true when that makes it smaller than legible or much smaller than
 * the size the customer asked for, so the studio can warn.
 */
export function fitCalligraphy(opts: {
  measured: number;
  refSize: number;
  /** Case width in drawing pixels. */
  W: number;
  /** The size the customer asked for (Small / Medium / Large, style scale included). */
  wanted: number;
}): { size: number; tooLong: boolean } {
  const { measured, refSize, W, wanted } = opts;
  if (!(measured > 0) || !(refSize > 0) || !(W > 0)) return { size: wanted, tooLong: false };
  const fits = (refSize * W * CALLIGRAPHY_WIDTH) / measured;
  if (fits >= wanted) return { size: wanted, tooLong: false };
  const floor = Math.max(W * CALLIGRAPHY_MIN_SIZE, wanted * CALLIGRAPHY_MIN_SHARE);
  return { size: fits, tooLong: fits < floor };
}

/** Calligraphy goes on materials that are printed or hot-stamped (not the laser-engraved wood). */
export function calligraphyAllowed(material: Pick<CaseMaterial, "design" | "textStyles">): boolean {
  return (
    material.design.text &&
    material.textStyles.some((s) => s === "print" || s === "emboss" || s === "deboss")
  );
}

/**
 * Foil colours (product colours drawn on the canvas, not UI tokens): the gradient across the
 * letters from dark to bright, the edge highlight and edge shadow of the stamped letters.
 */
export const CALLIGRAPHY_FOILS: Readonly<
  Record<
    CalligraphyFinish,
    { stops: readonly (readonly [number, string])[]; edgeLight: string; edgeDark: string }
  >
> = {
  gold: {
    stops: [
      [0, "#7a5714"],
      [0.22, "#d9b25a"],
      [0.4, "#fff0b8"],
      [0.55, "#c79a3a"],
      [0.75, "#f6dc8c"],
      [1, "#8a6519"],
    ],
    edgeLight: "rgba(255,248,220,0.85)",
    edgeDark: "rgba(70,45,5,0.7)",
  },
  silver: {
    stops: [
      [0, "#5b6066"],
      [0.22, "#b9bec4"],
      [0.4, "#ffffff"],
      [0.55, "#9aa0a7"],
      [0.75, "#e6e9ec"],
      [1, "#646a71"],
    ],
    edgeLight: "rgba(255,255,255,0.9)",
    edgeDark: "rgba(30,34,40,0.65)",
  },
};

/** CSS gradient of a foil, for live previews in the picker. */
export function foilCss(finish: CalligraphyFinish): string {
  const stops = CALLIGRAPHY_FOILS[finish].stops
    .map(([at, c]) => `${c} ${Math.round(at * 100)}%`)
    .join(", ");
  return `linear-gradient(115deg, ${stops})`;
}

/** What the customer chose; carried with the case design (and into the order once it opens). */
export interface CaseCalligraphyChoice {
  style: CalligraphyStyleId;
  finish: CalligraphyFinish;
}

/** A calligraphy choice from untrusted input (URL, stored cart line), or null when invalid. */
export function parseCalligraphyChoice(raw: unknown): CaseCalligraphyChoice | null {
  if (!raw || typeof raw !== "object") return null;
  const { style: s, finish: f } = raw as Record<string, unknown>;
  if (typeof s !== "string" || typeof f !== "string") return null;
  if (!(CALLIGRAPHY_STYLE_IDS as readonly string[]).includes(s)) return null;
  if (!(CALLIGRAPHY_FINISHES as readonly string[]).includes(f)) return null;
  return { style: s as CalligraphyStyleId, finish: f as CalligraphyFinish };
}

/** Where Muse's style swatches live (board job "daam-case-system" JOB 1 PART A). */
export const CALLIGRAPHY_R2_BASE = "https://daam-photos.qzm-daam.workers.dev/";

/** R2 key of a style's swatch: cases/calligraphy/<NN>-<style>/swatch-<gold|silver>.png. */
export function calligraphySwatchKey(s: CalligraphyStyle, finish: CalligraphyFinish): string {
  return `cases/calligraphy/${s.nn}-${s.id}/swatch-${finish}.png`;
}

/**
 * Swatch pictures by style and finish. Empty until Muse delivers them: fill it in with
 * `CALLIGRAPHY_R2_BASE + calligraphySwatchKey(style, finish)`. Until then (and for any one that
 * fails to load) the picker shows a live preview of the name in that style.
 */
export const CALLIGRAPHY_SWATCHES: Readonly<
  Partial<Record<CalligraphyStyleId, Partial<Record<CalligraphyFinish, string>>>>
> = {};

/** The swatch picture for a style and finish, or undefined to draw a live preview. https only. */
export function calligraphySwatch(
  id: CalligraphyStyleId,
  finish: CalligraphyFinish,
  swatches: Readonly<
    Partial<Record<CalligraphyStyleId, Partial<Record<CalligraphyFinish, string>>>>
  > = CALLIGRAPHY_SWATCHES,
): string | undefined {
  const url = Object.hasOwn(swatches, id) ? swatches[id]?.[finish]?.trim() : undefined;
  if (!url) return undefined;
  try {
    const u = new URL(url);
    return u.protocol === "https:" && /\.(png|jpe?g|webp)$/i.test(u.pathname) ? url : undefined;
  } catch {
    return undefined;
  }
}
