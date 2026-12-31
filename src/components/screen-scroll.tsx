import { useEffect, type ReactNode } from "react";
import { RefreshControl, StyleSheet, View, useWindowDimensions, type StyleProp, type ViewStyle } from "react-native";
import Animated, { type AnimatedRef, useAnimatedScrollHandler, useSharedValue } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ScrollMotionProvider } from "@/components/motion/scroll-motion";
import { colors } from "@/lib/theme";

/**
 * A page: fixed header on top, then the scrolling content. Publishes the scroll offset for the
 * website's scroll-driven motion (components/motion/scroll-motion.tsx).
 */
export function ScreenScroll({
  header,
  children,
  bg = "paper",
  contentStyle,
  refreshing,
  onRefresh,
  overlay,
  scrollRef,
}: {
  header?: ReactNode;
  children: ReactNode;
  bg?: keyof typeof colors;
  contentStyle?: StyleProp<ViewStyle>;
  refreshing?: boolean;
  onRefresh?: () => void;
  /** Sticky bars drawn over the bottom of the content (e.g. the phone page's buy bar). */
  overlay?: ReactNode;
  scrollRef?: AnimatedRef<Animated.ScrollView>;
}) {
  const insets = useSafeAreaInsets();
  const scrollY = useSharedValue(0);
  const viewportH = useSharedValue(844);
  const topInset = useSharedValue(insets.top);
  // The website's viewport is the whole window (its header and bottom bar float over the page).
  const { height: windowH } = useWindowDimensions();
  useEffect(() => {
    topInset.value = insets.top;
    viewportH.value = windowH - insets.top;
  }, [insets.top, topInset, viewportH, windowH]);
  const onScroll = useAnimatedScrollHandler((e) => {
    scrollY.value = e.contentOffset.y;
  });
  return (
    <View
      style={[styles.screen, { backgroundColor: colors[bg] }]}
    >
      {header}
      <ScrollMotionProvider value={{ scrollY, viewportH, topInset }}>
        <Animated.ScrollView
          ref={scrollRef}
          style={styles.scroll}
          contentContainerStyle={contentStyle}
          onScroll={onScroll}
          scrollEventThrottle={16}
          refreshControl={
            onRefresh ? <RefreshControl refreshing={!!refreshing} onRefresh={onRefresh} /> : undefined
          }
        >
          {children}
        </Animated.ScrollView>
      </ScrollMotionProvider>
      {overlay}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  scroll: { flex: 1 },
});
