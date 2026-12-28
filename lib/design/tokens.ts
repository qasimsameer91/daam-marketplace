/**
 * Raw brand colours for places CSS variables can't reach (viewport theme-color, OG images, emails).
 * Mirrors the @theme palette in app/globals.css — keep both in sync. Components must use
 * Tailwind token classes instead of these values.
 */
export const brandColors = {
  ink: "#1d1d1f",
  plum: "#2b0f1c",
  line: "#d2d2d7",
  paper: "#ffffff",
  lime: "#d8f500",
  graphite: "#2b0f1c",
  slate: "#6e6e73",
  mist: "#e8e8ed",
  clay: "#ad7456",
  clayInk: "#915b3f",
  sand: "#f5f5f7",
  pearl: "#f5f5f7",
  body: "#1d1d1f",
  success: "#cfe8c4",
  successInk: "#234016",
  warning: "#f3e0b8",
  warningInk: "#6b4e12",
  danger: "#f3d9c4",
  dangerInk: "#8a3b1f",
  info: "#cfe0ef",
  live: "#3ea76a",
  night: "#1a0912",
  nightSurface: "#3a1826",
  nightText: "#f4efe4",
} as const;

export type BrandColor = keyof typeof brandColors;
