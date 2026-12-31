import { StyleSheet, View } from "react-native";
import { useDataSource } from "@/hooks/use-data-source";
import { useI18n } from "@/hooks/use-i18n";
import { colors, space } from "@/lib/theme";
import { Icon } from "./icon";
import { Txt } from "./txt";

/** Shown while the app answers from the bundled snapshot instead of the live API. */
export function SampleDataNote({ inset = true }: { inset?: boolean }) {
  const source = useDataSource();
  const { t } = useI18n();
  if (source !== "fixture") return null;
  return (
    <View style={[styles.note, !inset && styles.flush]} accessibilityRole="text">
      <Icon name="information-outline" size={16} color="infoInk" />
      <Txt variant="caption" color="infoInk" style={styles.text}>
        {t("app.sampleData")}
      </Txt>
    </View>
  );
}

const styles = StyleSheet.create({
  note: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: colors.info,
    paddingHorizontal: space.md,
    paddingVertical: 6,
    borderRadius: 8,
    marginHorizontal: space.lg,
    marginBottom: space.sm,
  },
  flush: { marginHorizontal: 0, marginBottom: 0 },
  text: { flex: 1 },
});
