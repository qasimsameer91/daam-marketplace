import { StyleSheet, View } from "react-native";
import { useI18n } from "@/hooks/use-i18n";
import { formatPKR, formatPKRShort, isPriceKnown } from "@/lib/domain/pricing";
import { colors, radius } from "@/lib/theme";
import { Txt } from "./txt";

/** A price in Geist Mono: `Rs 125,000` (or `Rs 1.25 lac` when short). 0 = "Price soon". */
export function PriceText({
  amount,
  short = false,
  size = "md",
}: {
  amount: number;
  short?: boolean;
  size?: "md" | "lg";
}) {
  const { t } = useI18n();
  if (!isPriceKnown(amount)) {
    return (
      <Txt variant="label" color="slate">
        {t("store.priceSoon")}
      </Txt>
    );
  }
  return (
    <Txt
      variant={size === "lg" ? "monoBold" : "mono"}
      style={size === "lg" ? styles.lg : undefined}
    >
      {short ? formatPKRShort(amount) : formatPKR(amount)}
    </Txt>
  );
}

/**
 * Brand motif: price on a lime tag with a clipped top-start corner. Lime always sits behind ink
 * text (never lime text on white).
 */
export function PriceTag({ amount, size = "md" }: { amount: number; size?: "md" | "lg" }) {
  const { t } = useI18n();
  if (!isPriceKnown(amount)) {
    return (
      <View style={[styles.tag, styles.tagMuted]}>
        <Txt variant="label">{t("store.priceSoon")}</Txt>
      </View>
    );
  }
  return (
    <View style={[styles.tag, size === "lg" && styles.tagLg]}>
      <View style={styles.cut} />
      <Txt
        variant={size === "lg" ? "monoBold" : "mono"}
        style={size === "lg" ? styles.lg : styles.md}
      >
        {formatPKR(amount)}
      </Txt>
    </View>
  );
}

const styles = StyleSheet.create({
  md: { fontSize: 14 },
  lg: { fontSize: 24, lineHeight: 30 },
  tag: {
    alignSelf: "flex-start",
    backgroundColor: colors.lime,
    borderRadius: 6,
    paddingVertical: 3,
    paddingStart: 12,
    paddingEnd: 8,
    overflow: "hidden",
  },
  tagLg: { paddingVertical: 6, paddingStart: 18, paddingEnd: 12, borderRadius: radius.button },
  tagMuted: { backgroundColor: colors.mist, paddingStart: 8 },
  cut: {
    position: "absolute",
    top: -6,
    start: -6,
    width: 12,
    height: 12,
    backgroundColor: colors.paper,
    transform: [{ rotate: "45deg" }],
  },
});
