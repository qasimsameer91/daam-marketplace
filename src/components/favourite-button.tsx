import { Pressable, StyleSheet } from "react-native";
import { useFavourites } from "@/hooks/use-favourites";
import { useI18n } from "@/hooks/use-i18n";
import type { Favourite } from "@/lib/domain/favourites";
import { colors, TAP } from "@/lib/theme";
import { Icon } from "./icon";

/** Heart toggle; 44px tap target; state announced (not colour alone: filled vs outline icon). */
export function FavouriteButton({
  item,
  floating = false,
}: {
  item: Omit<Favourite, "savedAt">;
  floating?: boolean;
}) {
  const { has, toggle } = useFavourites();
  const { t } = useI18n();
  const saved = has(item.kind, item.id);
  return (
    <Pressable
      onPress={() => toggle(item)}
      accessibilityRole="button"
      accessibilityState={{ selected: saved }}
      accessibilityLabel={t(saved ? "a11y.unfavourite" : "a11y.favourite", { name: item.name })}
      hitSlop={6}
      style={({ pressed }) => [styles.btn, floating && styles.floating, pressed && styles.pressed]}
    >
      <Icon
        name={saved ? "heart" : "heart-outline"}
        size={22}
        color={saved ? "dangerInk" : "ink"}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  btn: {
    width: TAP,
    height: TAP,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: TAP / 2,
  },
  floating: { backgroundColor: colors.paper, borderWidth: 1, borderColor: colors.mist },
  pressed: { transform: [{ scale: 0.92 }] },
});
