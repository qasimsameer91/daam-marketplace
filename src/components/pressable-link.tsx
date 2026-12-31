import { router, type Href } from "expo-router";
import { Pressable, type PressableProps, type StyleProp, type ViewStyle } from "react-native";

interface Props extends Omit<PressableProps, "onPress" | "style"> {
  href: Href;
  style?: StyleProp<ViewStyle>;
  pressedStyle?: StyleProp<ViewStyle>;
}

/**
 * A pressable that navigates. Used instead of `<Link asChild>` so pressed styles work the same
 * on Android and in the web export.
 */
export function PressableLink({
  href,
  style,
  pressedStyle,
  accessibilityRole = "link",
  ...rest
}: Props) {
  return (
    <Pressable
      {...rest}
      accessibilityRole={accessibilityRole}
      onPress={() => router.push(href)}
      style={({ pressed }) => [style, pressed && pressedStyle]}
    />
  );
}
