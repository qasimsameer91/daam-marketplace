import { Pressable, StyleSheet, View } from "react-native";
import { colors, radius, TAP } from "@/lib/theme";
import { Icon, type IconName } from "./icon";
import { Txt } from "./txt";

/** Pill chip. Selected = lime behind ink text plus a check icon (not colour alone). */
export function Chip({
  label,
  selected = false,
  onPress,
  icon,
  accessibilityLabel,
}: {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  icon?: IconName;
  accessibilityLabel?: string;
}) {
  if (!onPress) {
    // Display-only chip (e.g. a colour or variant name): not a button.
    return (
      <View
        style={[styles.chip, styles.static]}
        accessible
        accessibilityLabel={accessibilityLabel ?? label}
      >
        {icon ? <Icon name={icon} size={15} /> : null}
        <Txt variant="label" numberOfLines={1}>
          {label}
        </Txt>
      </View>
    );
  }
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      accessibilityLabel={accessibilityLabel ?? label}
      hitSlop={4}
      style={({ pressed }) => [styles.chip, selected && styles.selected, pressed && styles.pressed]}
    >
      {selected ? <Icon name="check" size={15} /> : icon ? <Icon name={icon} size={15} /> : null}
      <Txt variant="label" numberOfLines={1}>
        {label}
      </Txt>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    minHeight: TAP - 4,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 14,
    borderRadius: radius.chip,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.paper,
  },
  selected: { backgroundColor: colors.lime, borderColor: colors.ink },
  pressed: { opacity: 0.8 },
  static: { minHeight: 34, backgroundColor: colors.pearl, borderColor: colors.mist },
});
