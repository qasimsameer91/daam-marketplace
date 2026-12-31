import { I18nManager, Platform } from "react-native";

/**
 * A style key that lands on the PHYSICAL left/right edge on every platform. React Native swaps
 * `left`/`right` under a forced RTL layout on native (doLeftAndRightSwapInRTL); the web export
 * doesn't. Used where the website positions by the physical edge (the hero's phone columns).
 */
export function physicalEdge(edge: "left" | "right"): "left" | "right" {
  if (Platform.OS === "web") return edge;
  const c = I18nManager.getConstants() as { isRTL: boolean; doLeftAndRightSwapInRTL?: boolean };
  const swap = c.isRTL && c.doLeftAndRightSwapInRTL !== false;
  return swap ? (edge === "left" ? "right" : "left") : edge;
}
