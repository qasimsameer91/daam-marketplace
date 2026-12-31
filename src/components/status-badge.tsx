import { StyleSheet, View } from "react-native";
import { colors, toneColors, type Tone } from "@/lib/theme";
import { Icon, type IconName } from "./icon";
import { Txt } from "./txt";

/** Status is never colour alone: always an icon and a text label. */
export function StatusBadge({
  tone,
  icon,
  label,
  compact = false,
}: {
  tone: Tone;
  icon: IconName;
  label: string;
  compact?: boolean;
}) {
  const c = toneColors[tone];
  return (
    <View
      style={[styles.badge, { backgroundColor: colors[c.bg] }, compact && styles.compact]}
      accessible
      accessibilityLabel={label}
    >
      <Icon name={icon} size={compact ? 13 : 15} color={c.fg} />
      <Txt variant="caption" color={c.fg} numberOfLines={1} style={styles.text}>
        {label}
      </Txt>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: 4,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  compact: { paddingHorizontal: 7, paddingVertical: 3 },
  text: { fontWeight: "600" },
});
