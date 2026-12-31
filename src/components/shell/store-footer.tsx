import { router } from "expo-router";
import { Store } from "lucide-react-native";
import { Pressable, StyleSheet, View } from "react-native";
import { T } from "@/components/t";
import { useI18n } from "@/hooks/use-i18n";
import { useOpenWeb } from "@/hooks/use-open-web";
import { colors } from "@/lib/theme";
import { StoreLogo } from "./store-logo";

/** Store footer (website `StoreFooter`): grey logo, tagline and four links. */
export function StoreFooter() {
  const { t } = useI18n();
  const openWeb = useOpenWeb();
  const links: [string, () => void][] = [
    [t("w.DaamStore.footerPta"), () => openWeb("/pta-guide")],
    [t("w.DaamStore.footerHelp"), () => openWeb("/help")],
    [t("w.DaamStore.footerContact"), () => openWeb("/contact")],
  ];
  return (
    <View style={styles.foot}>
      <StoreLogo tone="muted" />
      <T s={13} lh={19.5} ls={-0.12} c="slate" style={styles.tag}>
        {t("w.DaamStore.footerTagline")}
      </T>
      <View style={styles.links}>
        {links.map(([label, go]) => (
          <Pressable key={label} onPress={go} style={styles.link} accessibilityRole="link">
            <T s={12} lh={18} ls={-0.12} c="footLink">
              {label}
            </T>
          </Pressable>
        ))}
        <Pressable onPress={() => router.navigate("/market")} style={[styles.link, styles.gap]} accessibilityRole="link">
          <Store size={16} color={colors.footLink} strokeWidth={2} />
          <T s={12} lh={18} ls={-0.12} c="footLink">
            {t("w.DaamStore.navMarketplace")}
          </T>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  foot: { backgroundColor: colors.pearl, paddingTop: 32, paddingHorizontal: 16, paddingBottom: 48 },
  tag: { marginTop: 12 },
  links: { marginTop: 24, flexDirection: "row", flexWrap: "wrap", columnGap: 24, rowGap: 8 },
  link: { minHeight: 44, justifyContent: "center" },
  gap: { flexDirection: "row", alignItems: "center", gap: 4 },
});
