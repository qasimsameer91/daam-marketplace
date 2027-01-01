import { router } from "expo-router";
import { Image } from "@/components/remote-image";
import { useEffect } from "react";
import { StyleSheet, View, useWindowDimensions } from "react-native";
import Animated, {
  Easing,
  useAnimatedRef,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import { PressScale, useScrollMotion, viewportTop } from "@/components/motion/scroll-motion";
import { T } from "@/components/t";
import { useI18n } from "@/hooks/use-i18n";
import { useOpenWeb } from "@/hooks/use-open-web";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { HERO_PHONE_RANGE, HERO_PHONES, lyingSrc, rangeProgress, type MotionPhone } from "@/lib/store-config";
import { physicalEdge } from "@/lib/rtl";
import { colors } from "@/lib/theme";

/**
 * Store hero (website store-motion-hero.tsx + store-motion.css, phone layout): the headline in
 * the middle of a pearl frame, with a column of lying phone backs down each side, 69% off the
 * screen edge. Each phone swings in from its own side as its own position comes up the screen
 * (scroll-driven, reverses on scroll up), then floats gently. Reduced motion: all in place.
 */
export function MotionHero({ onShop }: { onShop: () => void }) {
  const { width: W } = useWindowDimensions();
  const { t, locale } = useI18n();
  const openWeb = useOpenWeb();
  const rtl = locale === "ur";
  const H = Math.min(820, Math.max(580, 1.5 * W));
  const rows = 3;
  const gapPad = 0.02 * W; // padding-block: 2% (of the width)
  const slotH = Math.min(H / rows - 12, 0.23 * W);
  const free = (H - 2 * gapPad - rows * slotH) / (rows + 1);
  const offset = (0.25 * H) / rows;

  return (
    <View style={[styles.hero, { minHeight: H }]}>
      {HERO_PHONES.map((phone, index) => {
        const side = index % 2 === 0 ? "start" : "end";
        const k = Math.floor(index / 2);
        const colTop = side === "start" ? -offset : offset;
        const top = colTop + gapPad + free * (k + 1) + slotH * k;
        return (
          <HeroPhone
            key={phone.src}
            phone={phone}
            side={side}
            top={top}
            slotH={slotH}
            rtl={rtl}
            nth={k}
          />
        );
      })}
      <View style={[styles.copy, { paddingHorizontal: 0.16 * W }]}>
        <T s={Math.min(44, Math.max(28, 0.074 * W))} lh={Math.min(44, Math.max(28, 0.074 * W)) * 1.07} w={600} ls={-0.5772} align="center" h balance>
          {t("w.Landing.h1a")}
          {"\n"}
          <T s={Math.min(44, Math.max(28, 0.074 * W))} lh={Math.min(44, Math.max(28, 0.074 * W)) * 1.07} w={600} ls={-0.5772} c="grey" h>
            {t("w.Landing.h1b")}
          </T>
        </T>
        <T s={17} lh={22.61} ls={-0.255} align="center" style={styles.lead}>
          {t("w.Landing.sub")}
        </T>
        <View style={styles.ctas}>
          <PressScale onPress={onShop} accessibilityRole="link" style={[styles.btn, styles.btnPrimary]}>
            <T s={17} lh={25.5} ls={-0.34} c="paper">
              {t("w.Landing.ctaShop")}
            </T>
          </PressScale>
          <PressScale onPress={() => openWeb("/phone-doctor")} accessibilityRole="link" style={styles.btn}>
            <T s={17} lh={25.5} ls={-0.34} c="plum">
              {t("w.Landing.ctaDoctor")}
            </T>
          </PressScale>
        </View>
      </View>
    </View>
  );
}

const HANG = 0.69;

function HeroPhone({
  phone,
  side,
  top,
  slotH,
  rtl,
  nth,
}: {
  phone: MotionPhone;
  side: "start" | "end";
  top: number;
  slotH: number;
  rtl: boolean;
  nth: number;
}) {
  const m = useScrollMotion();
  const reduced = useReducedMotion();
  const ref = useAnimatedRef<View>();
  // Lying: as wide as the upright phone is tall.
  const w = slotH * (phone.height / phone.width);
  const sx = side === "start" ? -1 : 1;
  const dir = rtl ? -1 : 1;
  const d = sx * dir;

  const slide = useAnimatedStyle(() => {
    if (!m || reduced) return { opacity: 1, transform: [{ translateX: 0 }, { rotate: "0deg" }, { scale: 1 }] };
    const box = viewportTop(m, ref);
    const p = box ? rangeProgress(box.top, box.height, m.viewportH.value, HERO_PHONE_RANGE) : 1;
    let tx: number;
    let rot: number;
    let sc: number;
    if (p < 0.78) {
      const f = p / 0.78;
      tx = (1.3 + (-0.05 - 1.3) * f) * w * d;
      rot = (14 + (-2 - 14) * f) * d;
      sc = 0.88 + (1.02 - 0.88) * f;
    } else {
      const f = (p - 0.78) / 0.22;
      tx = -0.05 * (1 - f) * w * d;
      rot = -2 * (1 - f) * d;
      sc = 1.02 + (1 - 1.02) * f;
    }
    return {
      opacity: Math.min(1, p / 0.55),
      transform: [{ translateX: tx }, { rotate: `${rot}deg` }, { scale: sc }],
    };
  });

  // sm-float: ±5 px and ±0.6°, 5.2 s (6.1 s on the end side), alternate, out of step.
  const float = useSharedValue(0);
  useEffect(() => {
    if (reduced) return;
    const dur = side === "end" ? 6100 : 5200;
    const delay = [0, 1700, 3100][nth] ?? 0;
    const start = Math.min(1, delay / dur);
    float.value = start;
    const ease = Easing.bezier(0.45, 0, 0.55, 1);
    float.value = withSequence(
      withTiming(1, { duration: dur * (1 - start), easing: ease }),
      withRepeat(withTiming(0, { duration: dur, easing: ease }), -1, true),
    );
  }, [float, nth, reduced, side]);
  const floatStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: -5 + 10 * float.value }, { rotate: `${sx * (-0.6 + 1.2 * float.value)}deg` }],
  }));

  return (
    <View
      ref={ref}
      collapsable={false}
      // Explicit left/right: the start column is on the right in Urdu (same on web and native).
      style={[styles.slot, { top, height: slotH, width: w }, { [physicalEdge((side === "start") !== rtl ? "left" : "right")]: -HANG * w }]}
    >
      <Animated.View style={[styles.fill, slide]}>
        <Animated.View style={[styles.fill, styles.shadow, floatStyle]}>
          <Image source={lyingSrc(phone.src, side, rtl)} style={styles.fill} contentFit="contain" priority="high" />
        </Animated.View>
      </Animated.View>
    </View>
  );
}

export function goShop() {
  router.navigate({ pathname: "/", params: { all: "1" } });
}

const styles = StyleSheet.create({
  hero: { backgroundColor: colors.pearl, overflow: "hidden", justifyContent: "center", alignItems: "center" },
  slot: { position: "absolute" },
  fill: { width: "100%", height: "100%" },
  shadow: { filter: "drop-shadow(0px 18px 18px rgba(29,29,31,0.16))" },
  copy: { width: "100%", paddingVertical: 48, alignItems: "center", zIndex: 2 },
  lead: { marginTop: 13.9 },
  ctas: { marginTop: 26.1, alignItems: "center", gap: 12 },
  btn: {
    borderRadius: 980,
    borderWidth: 1,
    borderColor: colors.plum,
    paddingVertical: 12,
    paddingHorizontal: 22,
    alignItems: "center",
  },
  btnPrimary: { backgroundColor: colors.plum },
});
