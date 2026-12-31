import { router } from "expo-router";
import { Menu, X } from "lucide-react-native";
import { useState } from "react";
import { Modal, Pressable, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { T } from "@/components/t";
import { useI18n } from "@/hooks/use-i18n";
import { useOpenWeb } from "@/hooks/use-open-web";
import { colors } from "@/lib/theme";
import { PakfonLogo } from "./store-logo";

/**
 * Marketplace top: the ribbon and the slim bar with the Pakfon "P" wordmark, language and the
 * menu (website `SiteShell` on a phone). The menu also holds the app's Saved, Account and
 * Settings pages.
 */
export function MarketHeader() {
  const insets = useSafeAreaInsets();
  const { t, locale, setLocale } = useI18n();
  const openWeb = useOpenWeb();
  const [open, setOpen] = useState(false);
  const go = (fn: () => void) => () => {
    setOpen(false);
    fn();
  };
  const links: [string, () => void][] = [
    [t("w.DaamHome.mRowAll"), () => router.push("/market/phones")],
    [t("w.DaamHome.mRowNew"), () => router.navigate("/")],
    [t("w.DaamHome.mRowSell"), () => openWeb("/sell")],
    [t("w.DaamHome.mRowBrands"), () => router.navigate("/brands")],
    [t("w.DaamHome.mRowPta"), () => openWeb("/pta-guide")],
    [t("tabs.favourites"), () => router.push("/saved")],
    [t("tabs.account"), () => router.push("/account")],
    [t("settings.title"), () => router.push("/settings")],
  ];
  return (
    <View style={{ paddingTop: insets.top, backgroundColor: colors.pearl }}>
      <View style={styles.ribbon}>
        <T s={13} lh={18.2} ls={-0.13} align="center">
          {t("w.Redesign.announcement")}
        </T>
      </View>
      <View style={styles.bar}>
        <Pressable onPress={() => router.navigate("/market")} accessibilityRole="link" hitSlop={6}>
          <PakfonLogo />
        </Pressable>
        <View style={styles.end}>
          <Pressable onPress={() => void setLocale(locale === "en" ? "ur" : "en")} style={styles.lang} accessibilityRole="button">
            <T s={13} lh={19.5} ls={-0.16}>
              {t("w.Home.switchLanguage")}
            </T>
          </Pressable>
          <Pressable onPress={() => setOpen(true)} style={styles.icon} accessibilityRole="button" accessibilityLabel={t("w.Redesign.exploreLabel")}>
            <Menu size={20} color={colors.ink} strokeWidth={2} />
          </Pressable>
        </View>
      </View>
      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <View style={[styles.sheet, { paddingTop: insets.top + 8 }]}>
          <View style={styles.sheetHead}>
            <PakfonLogo />
            <Pressable onPress={() => setOpen(false)} style={styles.icon} accessibilityRole="button" accessibilityLabel={t("app.close")}>
              <X size={22} color={colors.ink} strokeWidth={2} />
            </Pressable>
          </View>
          {links.map(([label, fn]) => (
            <Pressable key={label} onPress={go(fn)} style={styles.item} accessibilityRole="link">
              <T s={24} lh={32} w={600} ls={-0.48} h>
                {label}
              </T>
            </Pressable>
          ))}
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  ribbon: { paddingVertical: 10, paddingHorizontal: 16 },
  bar: {
    minHeight: 56,
    paddingHorizontal: 20,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.bar,
    borderBottomWidth: 1,
    borderBottomColor: colors.tabBarLine,
  },
  end: { marginStart: "auto", flexDirection: "row", alignItems: "center", gap: 4 },
  lang: { minHeight: 44, paddingHorizontal: 8, justifyContent: "center" },
  icon: { width: 44, height: 44, alignItems: "center", justifyContent: "center" },
  sheet: { flex: 1, backgroundColor: colors.paper, paddingHorizontal: 20 },
  sheetHead: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", minHeight: 56, marginBottom: 12 },
  item: { minHeight: 52, justifyContent: "center" },
});
