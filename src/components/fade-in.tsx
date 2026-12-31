import { useEffect, useState, type ReactNode } from "react";
import { Animated, Easing, type StyleProp, type ViewStyle } from "react-native";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { motion } from "@/lib/theme";

const EASE = Easing.bezier(...motion.ease);

/**
 * Entrance: opacity + a small rise (transform only). Reduced motion → opacity only.
 * `index` staggers at most 8 items, 30ms apart (web motion rules).
 */
export function FadeIn({
  children,
  index = 0,
  style,
}: {
  children: ReactNode;
  index?: number;
  style?: StyleProp<ViewStyle>;
}) {
  const reduced = useReducedMotion();
  const [progress] = useState(() => new Animated.Value(0));
  useEffect(() => {
    const anim = Animated.timing(progress, {
      toValue: 1,
      duration: motion.slow,
      delay: Math.min(index, motion.staggerMax) * motion.staggerStep,
      easing: EASE,
      useNativeDriver: true,
    });
    anim.start();
    return () => anim.stop();
  }, [index, progress]);
  const translateY = reduced
    ? 0
    : progress.interpolate({ inputRange: [0, 1], outputRange: [8, 0] });
  return (
    <Animated.View style={[style, { opacity: progress, transform: [{ translateY }] }]}>
      {children}
    </Animated.View>
  );
}
