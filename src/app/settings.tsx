import Constants from "expo-constants";
import { Pressable, ScrollView, StyleSheet, View } from "react-native";
import { Icon, type IconName } from "@/components/icon";
import { Card } from "@/components/key-value";
import { StatusBadge } from "@/components/status-badge";
import { Txt } from "@/components/txt";
import { useI18n } from "@/hooks/use-i18n";
import { openExternal } from "@/hooks/use-open-web";
import { config, links } from "@/lib/config";
import type { Locale } from "@/lib/i18n/translate";
import { colors, radius, space, TAP } from "@/lib/theme";

function Row({
  icon,
  label,
  onPress,
  trailing,
  disabled,
}: {
  icon: IconName;
  label: string;
  onPress?: () => void;
  trailing?: React.ReactNode;
  disabled?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || !onPress}
      accessibilityRole={onPress ? "link" : "text"}
      accessibilityState={{ disabled: !!disabled }}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      <Icon name={icon} size={22} color={disabled ? "slate" : "ink"} />
      <Txt variant="bodyBold" color={disabled ? "slate" : "ink"} style={styles.flex}>
        {label}
      </Txt>
      {trailing ? (
        <View>{trailing}</View>
      ) : onPress ? (
        <Icon name="open-in-new" color="slate" />
      ) : null}
    </Pressable>
  );
}

const LANGS: { id: Locale; key: string }[] = [
  { id: "en", key: "settings.english" },
  { id: "ur", key: "settings.urdu" },
];

export default function SettingsScreen() {
  const { t, locale, setLocale, needsRestart } = useI18n();
  const version = Constants.expoConfig?.version ?? "1.0.0";
  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <View style={styles.group}>
        <Txt variant="heading" accessibilityRole="header">
          {t("settings.language")}
        </Txt>
        <View accessibilityRole="radiogroup" style={styles.langs}>
          {LANGS.map((l) => {
            const on = locale === l.id;
            return (
              <Pressable
                key={l.id}
                onPress={() => void setLocale(l.id)}
                accessibilityRole="radio"
                accessibilityState={{ checked: on }}
                style={[styles.lang, on && styles.langOn]}
              >
                <Icon name={on ? "radiobox-marked" : "radiobox-blank"} size={22} />
                <Txt variant="bodyBold">{t(l.key)}</Txt>
              </Pressable>
            );
          })}
        </View>
        {needsRestart ? (
          <Card>
            <StatusBadge tone="info" icon="restart" label={t("settings.restartTitle")} />
            <Txt color="slate">{t("settings.restartBody")}</Txt>
          </Card>
        ) : null}
      </View>

      <View style={styles.group}>
        <Row
          icon="bell-outline"
          label={t("settings.priceAlerts")}
          disabled
          trailing={
            <StatusBadge
              tone="neutral"
              icon="clock-outline"
              label={t("settings.comingSoon")}
              compact
            />
          }
        />
      </View>

      <View style={styles.group}>
        <Txt variant="heading" accessibilityRole="header">
          {t("settings.about")}
        </Txt>
        <Txt color="slate">{t("settings.aboutBody")}</Txt>
        <Txt variant="caption" color="slate">
          {t("settings.version", { version })}
        </Txt>
        <Row
          icon="web"
          label={t("settings.website")}
          onPress={() => openExternal(`${config.apiUrl}/${locale}`)}
        />
        <Row
          icon="shield-lock-outline"
          label={t("settings.privacy")}
          onPress={() => openExternal(links.privacy)}
        />
        <Row
          icon="account-remove-outline"
          label={t("settings.deleteAccount")}
          onPress={() => openExternal(links.deleteAccount)}
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },
  content: { padding: space.lg, gap: space.xl, paddingBottom: space.xxl },
  group: { gap: space.sm },
  langs: { gap: space.sm },
  lang: {
    minHeight: TAP + 8,
    flexDirection: "row",
    alignItems: "center",
    gap: space.md,
    paddingHorizontal: space.md,
    borderRadius: radius.button,
    borderWidth: 1.5,
    borderColor: colors.line,
  },
  langOn: { borderColor: colors.ink, backgroundColor: colors.pearl },
  row: {
    minHeight: TAP + 8,
    flexDirection: "row",
    alignItems: "center",
    gap: space.md,
    paddingHorizontal: space.md,
    borderRadius: radius.button,
    borderWidth: 1,
    borderColor: colors.mist,
  },
  pressed: { opacity: 0.8 },
  flex: { flex: 1 },
});
