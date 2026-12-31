import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import type { ComponentProps } from "react";
import { colors, type ColorToken } from "@/lib/theme";

export type IconName = ComponentProps<typeof MaterialCommunityIcons>["name"];

/** Decorative icon (hidden from screen readers; the label next to it carries the meaning). */
export function Icon({
  name,
  size = 18,
  color = "ink",
}: {
  name: IconName;
  size?: number;
  color?: ColorToken;
}) {
  return (
    <MaterialCommunityIcons
      name={name}
      size={size}
      color={colors[color]}
      accessibilityElementsHidden
      importantForAccessibility="no"
    />
  );
}
