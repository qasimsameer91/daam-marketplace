/**
 * Pakfon design tokens, copied from the website (daam-marketplace `app/globals.css` @theme and the
 * computed styles of the mobile store pages, `components/landing/*.css`). Components use these
 * names only; no hex values outside this file.
 *
 * Rules carried over from the web:
 * - lime is never text on a light background; it always sits behind `ink` text.
 * - status is never colour alone (icon + label).
 * - tap targets >= 44.
 */
export const colors = {
  ink: "#1D1D1F",
  paper: "#FFFFFF",
  lime: "#D8F500",
  /** Plum: primary dark buttons, links and icons on the store. */
  plum: "#2B0F1C",
  graphite: "#2B0F1C",
  slate: "#6E6E73",
  /** "The right price." grey, spec lines. */
  grey: "#86868B",
  mist: "#E8E8ED",
  line: "#D2D2D7",
  pearl: "#F5F5F7",
  /** Footer links. */
  footLink: "#424245",
  /** Lineup card brand label (Apple-style orange). */
  brandOrange: "#BF4800",
  /** Store header / bottom bar glass. */
  bar: "rgba(251,251,253,0.95)",
  tabBar: "rgba(251,251,253,0.86)",
  tabBarLine: "rgba(0,0,0,0.08)",
  /** Filter pills. */
  pill: "rgba(0,0,0,0.055)",
  /** "Why buy" segmented tabs track. */
  tabsTrack: "rgba(232,232,237,0.8)",
  success: "#CFE8C4",
  successInk: "#234016",
  warning: "#F3E0B8",
  warningInk: "#6B4E12",
  danger: "#F3D9C4",
  dangerInk: "#8A3B1F",
  info: "#CFE0EF",
  infoInk: "#1F3E5A",
  clayInk: "#915B3F",
  /** Scrim behind sheets. */
  scrim: "rgba(29,29,31,0.45)",
  transparent: "transparent",
} as const;
export type ColorToken = keyof typeof colors;

export const radius = { card: 22, tile: 28, brand: 18, button: 980, chip: 999, input: 12, tag: 7 } as const;
export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const;
export const TAP = 44;
/** Page side padding of the store (`.ap-wrap`). */
export const WRAP = 22;

export const fonts = {
  sans: "Inter_400Regular",
  sansMedium: "Inter_500Medium",
  sansSemi: "Inter_600SemiBold",
  sansBold: "Inter_700Bold",
  display: "Inter_800ExtraBold",
  /** The web's "mono" stack is the same display face (Inter), not a monospace. */
  mono: "Inter_500Medium",
  monoBold: "Inter_700Bold",
  /** Urdu body/UI (Noto Naskh Arabic) and headings (Noto Nastaliq Urdu), as on the web. */
  urdu: "NotoNaskhArabic_400Regular",
  urduMedium: "NotoNaskhArabic_500Medium",
  urduSemi: "NotoNaskhArabic_600SemiBold",
  urduBold: "NotoNaskhArabic_700Bold",
  nastaliq: "NotoNastaliqUrdu_400Regular",
  nastaliqBold: "NotoNastaliqUrdu_700Bold",
} as const;

export type Weight = 400 | 500 | 600 | 700 | 800;
export function interFor(w: Weight): string {
  return w >= 800
    ? fonts.display
    : w >= 700
      ? fonts.sansBold
      : w >= 600
        ? fonts.sansSemi
        : w >= 500
          ? fonts.sansMedium
          : fonts.sans;
}
export function naskhFor(w: Weight): string {
  return w >= 700 ? fonts.urduBold : w >= 600 ? fonts.urduSemi : w >= 500 ? fonts.urduMedium : fonts.urdu;
}

/** Motion tokens (ms) and easing, same as the web. */
export const motion = {
  fast: 120,
  base: 200,
  slow: 320,
  slower: 500,
  /** cubic-bezier(0.2, 0, 0, 1) */
  ease: [0.2, 0, 0, 1] as const,
  staggerMax: 8,
  staggerStep: 30,
} as const;

export type Tone = "success" | "warning" | "danger" | "neutral" | "info";

/** Fill + ink pairs for status badges. */
export const toneColors: Record<Tone, { bg: ColorToken; fg: ColorToken }> = {
  success: { bg: "success", fg: "successInk" },
  warning: { bg: "warning", fg: "warningInk" },
  danger: { bg: "danger", fg: "dangerInk" },
  info: { bg: "info", fg: "infoInk" },
  neutral: { bg: "mist", fg: "ink" },
};
