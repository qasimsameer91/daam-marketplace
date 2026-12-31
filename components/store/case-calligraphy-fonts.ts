/*
 * Calligraphy fonts for the custom case (Google Fonts, all SIL OFL, self-hosted by next/font).
 *
 * The case studio imports this file with `import()` only when the customer opens the calligraphy
 * picker, and none of the fonts is preloaded: a font file is fetched only when a name is drawn in
 * it (document.fonts.load in the studio), so the case page doesn't pay for them up front.
 * next/font needs literal options, so each call is written out.
 */

import {
  Amiri,
  Aref_Ruqaa,
  Geist,
  Great_Vibes,
  Gulzar,
  Lateef,
  Noto_Nastaliq_Urdu,
  Pinyon_Script,
  Playfair_Display,
  Reem_Kufi,
} from "next/font/google";
import type { CalligraphyStyleId } from "@/lib/store/case-calligraphy";

const nastaliq = Noto_Nastaliq_Urdu({ weight: "700", subsets: ["arabic"], preload: false });
const gulzar = Gulzar({ weight: "400", subsets: ["arabic"], preload: false });
const naskh = Amiri({ weight: "700", subsets: ["arabic"], preload: false });
const ruqah = Aref_Ruqaa({ weight: "700", subsets: ["arabic"], preload: false });
const kufi = Reem_Kufi({ weight: "700", subsets: ["arabic"], preload: false });
const lateef = Lateef({ weight: "700", subsets: ["arabic"], preload: false });
const script = Great_Vibes({ weight: "400", subsets: ["latin"], preload: false });
const pinyon = Pinyon_Script({ weight: "400", subsets: ["latin"], preload: false });
const monogram = Playfair_Display({ weight: "700", subsets: ["latin"], preload: false });
const minimal = Geist({ weight: "600", subsets: ["latin"], preload: false });

/** CSS font-family of each style (next/font's own family name plus its fallback). */
export const CALLIGRAPHY_FONT_FAMILIES: Readonly<Record<CalligraphyStyleId, string>> = {
  nastaliq: nastaliq.style.fontFamily,
  gulzar: gulzar.style.fontFamily,
  naskh: naskh.style.fontFamily,
  ruqah: ruqah.style.fontFamily,
  kufi: kufi.style.fontFamily,
  lateef: lateef.style.fontFamily,
  script: script.style.fontFamily,
  pinyon: pinyon.style.fontFamily,
  monogram: monogram.style.fontFamily,
  minimal: minimal.style.fontFamily,
};
