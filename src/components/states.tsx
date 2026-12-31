import { StyleSheet, View } from "react-native";
import { useI18n } from "@/hooks/use-i18n";
import { colors, space } from "@/lib/theme";
import { Button } from "./button";
import { Icon, type IconName } from "./icon";
import { Txt } from "./txt";

export function EmptyState({
  icon = "magnify",
  title,
  body,
  actionLabel,
  onAction,
}: {
  icon?: IconName;
  title: string;
  body?: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <View style={styles.box} accessibilityRole="summary">
      <View style={styles.iconWrap}>
        <Icon name={icon} size={28} />
      </View>
      <Txt variant="heading" align="center">
        {title}
      </Txt>
      {body ? (
        <Txt color="slate" align="center">
          {body}
        </Txt>
      ) : null}
      {actionLabel && onAction ? (
        <Button label={actionLabel} kind="secondary" onPress={onAction} />
      ) : null}
    </View>
  );
}

export function ErrorState({
  onRetry,
  title,
  body,
}: {
  onRetry?: () => void;
  title?: string;
  body?: string;
}) {
  const { t } = useI18n();
  return (
    <View style={styles.box} accessibilityRole="alert">
      <View style={[styles.iconWrap, styles.danger]}>
        <Icon name="wifi-off" size={28} color="dangerInk" />
      </View>
      <Txt variant="heading" align="center">
        {title ?? t("states.errorTitle")}
      </Txt>
      <Txt color="slate" align="center">
        {body ?? t("states.errorBody")}
      </Txt>
      {onRetry ? <Button label={t("app.retry")} icon="refresh" onPress={onRetry} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    alignItems: "center",
    gap: space.md,
    paddingHorizontal: space.xl,
    paddingVertical: space.xxl,
  },
  iconWrap: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.pearl,
  },
  danger: { backgroundColor: colors.danger },
});
