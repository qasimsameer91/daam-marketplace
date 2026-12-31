import { router } from "expo-router";
import { Pressable, StyleSheet, View } from "react-native";
import { T } from "@/components/t";
import { useI18n } from "@/hooks/use-i18n";
import { useOpenWeb } from "@/hooks/use-open-web";
import { colors } from "@/lib/theme";
import { PakfonLogo } from "./store-logo";

/** Marketplace footer (website `SiteFooter` on a phone). */
export function MarketFooter() {
  const { t } = useI18n();
  const openWeb = useOpenWeb();
  const explore: [string, () => void][] = [
    [t("w.DaamHome.mRowAll"), () => router.push("/market/phones")],
    [t("w.Market.allBrands"), () => router.navigate("/brands")],
    [t("w.DaamHome.mobileShops"), () => openWeb("/shops")],
    [t("w.Market.sell"), () => openWeb("/sell")],
    [t("w.Redesign.favorites"), () => router.push("/saved")],
  ];
  const help: [string, string][] = [
    [t("w.DaamHome.mRowPta"), "/pta-guide"],
    [t("w.DaamHome.mRowSafety"), "/safety"],
    [t("w.Market.pages.about"), "/about"],
    [t("w.Market.pages.contact"), "/contact"],
    [t("w.Market.pages.help"), "/help"],
    [t("w.Shell.terms"), "/terms"],
    [t("w.Shell.privacy"), "/privacy"],
    [t("w.Market.pages.policies"), "/policies/listings"],
    [t("w.Market.pages.for-shops"), "/for-shops"],
    [t("w.Market.pages.report-stolen"), "/report-stolen"],
  ];
  return (
    <View style={styles.foot}>
      <PakfonLogo />
      <T s={20} lh={32.5} ls={-0.5} c="slate" style={styles.title}>
        {t("w.Redesign.footerTitle")}
      </T>
      <T s={14} lh={22.75} c="slate" style={styles.copy}>
        {t("w.Market.footerCopy")}
      </T>
      <T s={12} lh={16} w={600} ls={1.2} upper style={styles.head}>
        {t("w.Market.explore")}
      </T>
      {explore.map(([label, go]) => (
        <Pressable key={label} onPress={go} style={styles.link} accessibilityRole="link">
          <T s={13} lh={19.5} c="footLink">
            {label}
          </T>
        </Pressable>
      ))}
      <T s={12} lh={16} w={600} ls={1.2} upper style={styles.head}>
        {t("w.Market.help")}
      </T>
      <View style={styles.grid}>
        {help.map(([label, path]) => (
          <Pressable key={label} onPress={() => openWeb(path)} style={[styles.link, styles.half]} accessibilityRole="link">
            <T s={13} lh={19.5} c="footLink">
              {label}
            </T>
          </Pressable>
        ))}
      </View>
      <View style={styles.rule} />
      <T s={12} lh={18} c="slate">
        [ PAKFON ] · {t("w.Redesign.madeForPakistan")}
      </T>
    </View>
  );
}

const styles = StyleSheet.create({
  foot: { backgroundColor: colors.pearl, paddingTop: 48, paddingHorizontal: 20, paddingBottom: 48 },
  title: { marginTop: 20 },
  copy: { marginTop: 16 },
  head: { marginTop: 40, marginBottom: 12 },
  link: { minHeight: 44, justifyContent: "center" },
  grid: { flexDirection: "row", flexWrap: "wrap" },
  half: { width: "50%" },
  rule: { height: 1, backgroundColor: colors.line, marginTop: 32, marginBottom: 24 },
});
