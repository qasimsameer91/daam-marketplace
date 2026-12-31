import { StyleSheet } from "react-native";
import { useI18n } from "@/hooks/use-i18n";
import { colors, radius, space, TAP } from "@/lib/theme";
import { Icon } from "./icon";
import { Txt } from "./txt";
import { PressableLink } from "./pressable-link";

/** Looks like a search field; opens the search screen. */
export function SearchBarButton() {
  const { t } = useI18n();
  return (
    <PressableLink
      href="/search"
      accessibilityRole="search"
      accessibilityLabel={t("a11y.searchButton")}
      style={[styles.bar]}
      pressedStyle={styles.pressed}
    >
      <Icon name="magnify" size={20} color="slate" />
      <Txt color="slate" numberOfLines={1} style={styles.text}>
        {t("home.searchPlaceholder")}
      </Txt>
    </PressableLink>
  );
}

const styles = StyleSheet.create({
  bar: {
    minHeight: TAP + 4,
    flexDirection: "row",
    alignItems: "center",
    gap: space.sm,
    paddingHorizontal: space.md,
    borderRadius: radius.input,
    backgroundColor: colors.pearl,
    borderWidth: 1,
    borderColor: colors.mist,
  },
  pressed: { opacity: 0.85 },
  text: { flex: 1 },
});
