import { StyleSheet, View } from "react-native";
import { useI18n } from "@/hooks/use-i18n";
import { space, TAP } from "@/lib/theme";
import { Icon } from "./icon";
import { Txt } from "./txt";
import { PressableLink } from "./pressable-link";

export function SectionHeader({
  title,
  subtitle,
  href,
}: {
  title: string;
  subtitle?: string;
  href?: string;
}) {
  const { t, rtl } = useI18n();
  return (
    <View style={styles.row}>
      <View style={styles.text}>
        <Txt variant="title" accessibilityRole="header">
          {title}
        </Txt>
        {subtitle ? (
          <Txt variant="caption" color="slate">
            {subtitle}
          </Txt>
        ) : null}
      </View>
      {href ? (
        <PressableLink
          href={href as never}
          accessibilityRole="link"
          style={styles.link}
          hitSlop={4}
        >
          <Txt variant="label">{t("app.seeAll")}</Txt>
          <Icon name={rtl ? "chevron-left" : "chevron-right"} />
        </PressableLink>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    paddingHorizontal: space.lg,
    marginBottom: space.sm,
    gap: space.sm,
  },
  text: { flex: 1 },
  link: { minHeight: TAP, flexDirection: "row", alignItems: "center", gap: 2 },
});
