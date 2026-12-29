import type { LandingPhone } from "./daam-landing";

/** Best cut-out picture of a phone: Muse's render, or its studio photo. */
export function pic(
  p: LandingPhone,
  view: "front" | "back" | "side" | "lineup" | "pair" = "front",
): string {
  return p.renders?.[view] ?? p.photos[view === "back" ? 1 : 0] ?? p.photos[0] ?? "";
}
