import { Pressable, ScrollView, StyleSheet, View } from "react-native";
import { useI18n } from "@/hooks/use-i18n";
import { colors, radius, space, TAP } from "@/lib/theme";
import { Chip } from "./chip";
import { Icon } from "./icon";
import { Txt } from "./txt";

export interface ActiveChip {
  key: string;
  label: string;
  onRemove: () => void;
}

/** Result count, filter button and removable chips for the active filters. */
export function ListToolbar({
  countLabel,
  activeCount,
  onOpenFilters,
  chips,
}: {
  countLabel?: string;
  activeCount: number;
  onOpenFilters: () => void;
  chips: ActiveChip[];
}) {
  const { t } = useI18n();
  return (
    <View style={styles.wrap}>
      <View style={styles.row}>
        <Txt variant="label" color="slate" style={styles.count}>
          {countLabel ?? " "}
        </Txt>
        <Pressable
          onPress={onOpenFilters}
          accessibilityRole="button"
          accessibilityLabel={
            activeCount ? t("filters.activeCount", { count: activeCount }) : t("filters.open")
          }
          style={({ pressed }) => [
            styles.filterBtn,
            activeCount > 0 && styles.filterOn,
            pressed && styles.pressed,
          ]}
        >
          <Icon name="tune-variant" />
          <Txt variant="label">
            {activeCount ? t("filters.activeCount", { count: activeCount }) : t("filters.open")}
          </Txt>
        </Pressable>
      </View>
      {chips.length > 0 ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chips}
        >
          {chips.map((c) => (
            <Chip
              key={c.key}
              label={c.label}
              selected
              onPress={c.onRemove}
              accessibilityLabel={`${c.label}, ${t("filters.clear")}`}
            />
          ))}
        </ScrollView>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: space.sm, paddingBottom: space.sm },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: space.lg,
  },
  count: { flex: 1 },
  filterBtn: {
    minHeight: TAP,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    borderRadius: radius.button,
    borderWidth: 1.5,
    borderColor: colors.ink,
  },
  filterOn: { backgroundColor: colors.lime },
  pressed: { opacity: 0.8 },
  chips: { paddingHorizontal: space.lg, gap: space.sm },
});
