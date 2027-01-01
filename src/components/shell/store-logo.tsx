import { Image } from "@/components/remote-image";
import { StyleSheet, Text, View } from "react-native";
import { colors, fonts } from "@/lib/theme";

const P_MARK = require("../../../assets/brand/pakfon-icon-192.png");

/**
 * Pakfon Store logo, as on the website's store header (components/store/store-logo.tsx): the
 * approved Pakfon "P" symbol followed by the word STORE. Always laid out LTR (it is the logo).
 * `tone="muted"` is the footer's grey.
 */
export function StoreLogo({ tone = "ink" }: { tone?: "ink" | "muted" }) {
  const c = tone === "ink" ? colors.ink : colors.slate;
  return (
    <View style={styles.row} accessible accessibilityLabel="Pakfon Store">
      <Image source={P_MARK} style={styles.p} contentFit="cover" />
      <Text style={[styles.pWord, { color: c }]}>STORE</Text>
    </View>
  );
}

/** Marketplace wordmark: the approved Pakfon "P" symbol and PAKFON (site-shell.tsx). */
export function PakfonLogo() {
  return (
    <View style={styles.row} accessible accessibilityLabel="Pakfon">
      <Image source={P_MARK} style={styles.p} contentFit="cover" />
      <Text style={styles.pWord}>PAKFON</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", direction: "ltr", gap: 8 },
  p: { width: 36, height: 36, borderRadius: 8 },
  pWord: { fontFamily: fonts.display, fontSize: 18, lineHeight: 18, letterSpacing: 2.16, color: colors.ink, includeFontPadding: false },
});
