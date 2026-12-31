import { ActivityIndicator, Pressable, StyleSheet, View, type PressableProps } from "react-native";
import { colors, radius, TAP } from "@/lib/theme";
import { Icon, type IconName } from "./icon";
import { Txt } from "./txt";

type Kind = "primary" | "secondary" | "ghost";

interface ButtonProps extends Omit<PressableProps, "children" | "style"> {
  label: string;
  kind?: Kind;
  icon?: IconName;
  loading?: boolean;
  full?: boolean;
}

/** 44px+ tap target, radius 10. Primary = lime behind ink text. */
export function Button({
  label,
  kind = "primary",
  icon,
  loading,
  full,
  disabled,
  ...rest
}: ButtonProps) {
  const off = disabled || loading;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!off, busy: !!loading }}
      disabled={off}
      style={({ pressed }) => [
        styles.base,
        styles[kind],
        full && styles.full,
        off && styles.disabled,
        pressed && styles.pressed,
      ]}
      {...rest}
    >
      <View style={styles.inner}>
        {loading ? <ActivityIndicator color={colors.ink} /> : icon ? <Icon name={icon} /> : null}
        <Txt variant="bodyBold">{label}</Txt>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: TAP + 4,
    borderRadius: radius.button,
    paddingHorizontal: 18,
    justifyContent: "center",
  },
  inner: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8 },
  primary: { backgroundColor: colors.lime },
  secondary: { backgroundColor: colors.paper, borderWidth: 1.5, borderColor: colors.ink },
  ghost: { backgroundColor: "transparent" },
  full: { alignSelf: "stretch" },
  disabled: { opacity: 0.5 },
  pressed: { transform: [{ scale: 0.98 }], opacity: 0.9 },
});
