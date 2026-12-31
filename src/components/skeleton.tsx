import { useEffect, useState } from "react";
import { Animated, StyleSheet, View, type DimensionValue } from "react-native";
import { useI18n } from "@/hooks/use-i18n";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { colors, radius, space } from "@/lib/theme";

/** Placeholder block; pulses opacity (static when reduced motion is on). */
export function Skeleton({
  width = "100%",
  height = 16,
  round = 6,
}: {
  width?: DimensionValue;
  height?: number;
  round?: number;
}) {
  const reduced = useReducedMotion();
  const [pulse] = useState(() => new Animated.Value(0.6));
  useEffect(() => {
    if (reduced) return;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1, duration: 700, useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 0.6, duration: 700, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [pulse, reduced]);
  return (
    <Animated.View
      style={{
        width,
        height,
        borderRadius: round,
        backgroundColor: colors.mist,
        opacity: reduced ? 0.8 : pulse,
      }}
    />
  );
}

export function CardSkeleton() {
  return (
    <View style={styles.card}>
      <Skeleton height={140} round={radius.card - 4} />
      <Skeleton width="80%" />
      <Skeleton width="45%" height={20} />
    </View>
  );
}

/** Grid of card skeletons announced as "Loading" to screen readers. */
export function GridSkeleton({ count = 6 }: { count?: number }) {
  const { t } = useI18n();
  return (
    <View
      style={styles.grid}
      accessible
      accessibilityLabel={t("app.loading")}
      accessibilityRole="progressbar"
    >
      {Array.from({ length: count }, (_, i) => (
        <View key={i} style={styles.cell}>
          <CardSkeleton />
        </View>
      ))}
    </View>
  );
}

export function DetailSkeleton() {
  const { t } = useI18n();
  return (
    <View
      style={styles.detail}
      accessible
      accessibilityLabel={t("app.loading")}
      accessibilityRole="progressbar"
    >
      <Skeleton height={300} round={radius.card} />
      <Skeleton width="70%" height={26} />
      <Skeleton width="40%" height={30} />
      <Skeleton height={60} />
      <Skeleton height={120} />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: space.sm,
    padding: space.sm,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.mist,
  },
  grid: { flexDirection: "row", flexWrap: "wrap", paddingHorizontal: space.md },
  cell: { width: "50%", padding: space.xs },
  detail: { padding: space.lg, gap: space.lg },
});
