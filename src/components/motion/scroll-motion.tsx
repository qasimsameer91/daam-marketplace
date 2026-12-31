import { createContext, useContext, type ReactNode } from "react";
import { Pressable, View, type PressableProps, type StyleProp, type ViewStyle } from "react-native";
import Animated, {
  type AnimatedRef,
  Easing,
  measure,
  useAnimatedRef,
  type SharedValue,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from "react-native-reanimated";
import { useEffect } from "react";
import { useReducedMotion } from "@/hooks/use-reduced-motion";

/**
 * The website's scroll-driven motion (CSS `animation-timeline: view()`), natively: the screen's
 * Animated.ScrollView publishes its scroll offset and height here, and each moving element works
 * out its own "cover"/"entry" progress from its position in the scroll content. Only transform and
 * opacity move. Reduced motion: everything sits in its final place.
 */
export interface ScrollMotion {
  scrollY: SharedValue<number>;
  /** Height of the visible page (header + scroll view), like the website's viewport. */
  viewportH: SharedValue<number>;
  /** Screen y where that page starts (below the status bar). */
  topInset: SharedValue<number>;
}

/** Top of a measured box relative to the page viewport (worklet). Subscribes to scrolling. */
export function viewportTop(m: ScrollMotion, ref: AnimatedRef<View>): { top: number; height: number } | null {
  "worklet";
  // Reading scrollY makes the calling animated style re-run on every scroll frame.
  const y = m.scrollY.value;
  const box = measure(ref);
  if (!box || y !== y) return null;
  return { top: box.pageY - m.topInset.value, height: box.height };
}
const Ctx = createContext<ScrollMotion | null>(null);
export function ScrollMotionProvider({ value, children }: { value: ScrollMotion; children: ReactNode }) {
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
export function useScrollMotion(): ScrollMotion | null {
  return useContext(Ctx);
}

/** --ease-standard: cubic-bezier(0.16, 1, 0.3, 1) */
export const EASE_STANDARD = Easing.bezier(0.16, 1, 0.3, 1);

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

/** `.store-press`: scale 0.97 while pressed (120 ms). One element, so layout styles apply as given. */
export function PressScale({
  style,
  children,
  scaleTo = 0.97,
  ...rest
}: Omit<PressableProps, "style" | "children"> & { style?: StyleProp<ViewStyle>; children?: ReactNode; scaleTo?: number }) {
  const reduced = useReducedMotion();
  const s = useSharedValue(1);
  const a = useAnimatedStyle(() => ({ transform: [{ scale: s.value }] }));
  return (
    <AnimatedPressable
      {...rest}
      style={[style, a]}
      onPressIn={(e) => {
        if (!reduced) s.value = withTiming(scaleTo, { duration: 120, easing: EASE_STANDARD });
        rest.onPressIn?.(e);
      }}
      onPressOut={(e) => {
        s.value = withTiming(1, { duration: 120, easing: EASE_STANDARD });
        rest.onPressOut?.(e);
      }}
    >
      {children}
    </AnimatedPressable>
  );
}

/** `.store-in`: fade (from 0.3) and rise 14 px on load, 30 ms stagger (max 8). */
export function StoreIn({ index = 0, style, children }: { index?: number; style?: StyleProp<ViewStyle>; children: ReactNode }) {
  const reduced = useReducedMotion();
  const p = useSharedValue(reduced ? 1 : 0);
  useEffect(() => {
    if (reduced) {
      p.value = 1;
      return;
    }
    p.value = withDelay(Math.min(Math.max(index, 0), 7) * 30, withTiming(1, { duration: 320, easing: EASE_STANDARD }));
  }, [index, p, reduced]);
  const a = useAnimatedStyle(() => ({
    opacity: 0.3 + 0.7 * p.value,
    transform: [{ translateY: 14 * (1 - p.value) }],
  }));
  return <Animated.View style={[style, a]}>{children}</Animated.View>;
}

/**
 * `.store-scroll-in`: fade and rise 18 px as the card enters the screen, over the "entry" range
 * col×6% … 35%+col×6% (each column starts a little later, so a row cascades).
 */
export function ScrollIn({ col = 0, style, children }: { col?: number; style?: StyleProp<ViewStyle>; children: ReactNode }) {
  const m = useScrollMotion();
  const reduced = useReducedMotion();
  const ref = useAnimatedRef<View>();
  const a = useAnimatedStyle(() => {
    if (!m || reduced) return { opacity: 1, transform: [{ translateY: 0 }] };
    const box = viewportTop(m, ref);
    if (!box || box.height <= 0) return { opacity: 1, transform: [{ translateY: 0 }] };
    const entry = (m.viewportH.value - box.top) / box.height;
    const start = col * 0.06;
    const end = 0.35 + col * 0.06;
    const t = Math.min(1, Math.max(0, (entry - start) / (end - start)));
    return { opacity: t, transform: [{ translateY: 18 * (1 - t) }] };
  });
  return (
    <View ref={ref} style={style} collapsable={false}>
      <Animated.View style={[styles.fill, a]}>{children}</Animated.View>
    </View>
  );
}

/** Shared value 0→1 that follows `on` with a timing curve (crossfades). */
export function useTimed(on: boolean, duration: number, easing = EASE_STANDARD) {
  const v = useSharedValue(on ? 1 : 0);
  useEffect(() => {
    v.value = withTiming(on ? 1 : 0, { duration, easing });
  }, [on, duration, easing, v]);
  return v;
}

export { interpolate };

const styles = { fill: { flex: 1 } } as const;
