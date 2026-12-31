import { Stethoscope } from "lucide-react-native";
import { useEffect } from "react";
import { Pressable, StyleSheet } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import { useI18n } from "@/hooks/use-i18n";
import { useOpenWeb } from "@/hooks/use-open-web";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { colors } from "@/lib/theme";

/**
 * Phone Doctor button (website `FloatingDoctor`): a 48 px lime circle 12 px above the bottom bar
 * at the end edge. Pops in after 600 ms, then bobs gently. Opens Phone Doctor on the website.
 */
export function FloatingDoctor({ bottom }: { bottom: number }) {
  const { t } = useI18n();
  const openWeb = useOpenWeb();
  const reduced = useReducedMotion();
  const enter = useSharedValue(reduced ? 1 : 0);
  const bob = useSharedValue(0);
  useEffect(() => {
    if (reduced) {
      enter.value = 1;
      return;
    }
    enter.value = withDelay(600, withTiming(1, { duration: 500, easing: Easing.bezier(0.34, 1.56, 0.64, 1) }));
    bob.value = withDelay(
      1200,
      withRepeat(
        withSequence(
          withTiming(-5, { duration: 1600, easing: Easing.inOut(Easing.ease) }),
          withTiming(0, { duration: 1600, easing: Easing.inOut(Easing.ease) }),
        ),
        -1,
      ),
    );
  }, [bob, enter, reduced]);
  const a = useAnimatedStyle(() => ({
    opacity: Math.min(1, enter.value),
    transform: [{ translateY: 24 * (1 - enter.value) + bob.value }],
  }));
  return (
    <Animated.View style={[styles.wrap, { bottom }, a]} pointerEvents="box-none">
      <Pressable
        onPress={() => openWeb("/phone-doctor")}
        accessibilityRole="link"
        accessibilityLabel={t("w.Landing.finder")}
        style={styles.btn}
      >
        <Stethoscope size={20} color={colors.ink} strokeWidth={2} />
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: "absolute", end: 16, zIndex: 40 },
  btn: {
    width: 48,
    height: 48,
    borderRadius: 999,
    backgroundColor: colors.lime,
    borderWidth: 1,
    borderColor: colors.line,
    alignItems: "center",
    justifyContent: "center",
    boxShadow: "0px 18px 40px -18px rgba(0,0,0,0.22), 0px 2px 8px -4px rgba(0,0,0,0.08)",
  },
});
