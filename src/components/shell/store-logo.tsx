import { Image } from "expo-image";
import { StyleSheet, Text, View } from "react-native";
import { colors, fonts } from "@/lib/theme";

const P_MARK = require("../../../assets/brand/pakfon-icon-192.png");

/**
 * Pakfon Store wordmark, as on the website's store header: the `[ PAKFON ]` bracket mark with a
 * lime STORE tag. Always laid out LTR (it is the logo). `tone="muted"` is the footer's grey.
 */
export function StoreLogo({ tone = "ink" }: { tone?: "ink" | "muted" }) {
  const c = tone === "ink" ? colors.ink : colors.slate;
  return (
    <View style={styles.row} accessible accessibilityLabel="Pakfon Store">
      <View style={styles.mark}>
        <Text style={[styles.bracket, { color: c }]}>[</Text>
        <Text style={[styles.word, { color: c }]}>PAKFON</Text>
        <Text style={[styles.bracket, { color: c }]}>]</Text>
      </View>
      <View style={styles.tag}>
        <Text style={styles.tagText}>STORE</Text>
      </View>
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
  mark: { flexDirection: "row", alignItems: "center", height: 24 },
  bracket: { fontFamily: fonts.display, fontSize: 24, lineHeight: 24, letterSpacing: -0.96, includeFontPadding: false },
  word: {
    fontFamily: fonts.display,
    fontSize: 12,
    lineHeight: 12,
    letterSpacing: 1.44,
    paddingHorizontal: 2,
    includeFontPadding: false,
  },
  tag: { backgroundColor: colors.lime, borderRadius: 7, paddingHorizontal: 7, paddingVertical: 4 },
  tagText: {
    fontFamily: fonts.display,
    fontSize: 11.04,
    lineHeight: 11.04,
    letterSpacing: 1.5456,
    color: colors.ink,
    includeFontPadding: false,
  },
  p: { width: 36, height: 36, borderRadius: 8 },
  pWord: { fontFamily: fonts.display, fontSize: 18, lineHeight: 18, letterSpacing: 2.16, color: colors.ink, includeFontPadding: false },
});
