/**
 * Daam design tokens, copied from the web app (`app/globals.css` @theme in daam-marketplace).
 * Components use these names only; no hex values outside this file.
 *
 * Rules carried over from the web:
 * - lime is never text on a light background; it always sits behind `ink` text.
 * - status is never colour alone (icon + label).
 * - card radius 14, buttons 10, chips pill; tap targets >= 44.
 */
export const colors = {
  ink: "#1D1D1F",
  paper: "#FFFFFF",
  lime: "#D8F500",
  graphite: "#2B0F1C",
  slate: "#6E6E73",
  mist: "#E8E8ED",
  line: "#D2D2D7",
  pearl: "#F5F5F7",
  success: "#CFE8C4",
  successInk: "#234016",
  warning: "#F3E0B8",
  warningInk: "#6B4E12",
  danger: "#F3D9C4",
  dangerInk: "#8A3B1F",
  info: "#CFE0EF",
  infoInk: "#1F3E5A",
  /** Scrim behind sheets. */
  scrim: "rgba(29,29,31,0.45)",
} as const;
export type ColorToken = keyof typeof colors;

export const radius = { card: 14, button: 10, chip: 999, input: 10 } as const;
export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const;
export const TAP = 44;

export const fonts = {
  sans: "Geist_400Regular",
  sansMedium: "Geist_500Medium",
  sansBold: "Geist_700Bold",
  display: "Geist_800ExtraBold",
  mono: "GeistMono_500Medium",
  monoBold: "GeistMono_700Bold",
  urdu: "NotoNastaliqUrdu_400Regular",
  urduBold: "NotoNastaliqUrdu_700Bold",
} as const;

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
