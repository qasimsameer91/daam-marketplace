import { Image } from "@/components/remote-image";
import { useState } from "react";
import {
  FlatList,
  StyleSheet,
  useWindowDimensions,
  View,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from "react-native";
import { useI18n } from "@/hooks/use-i18n";
import { colors, radius, space } from "@/lib/theme";
import { ProductImage } from "./product-image";
import { Txt } from "./txt";

/** Swipeable photo gallery (paging FlatList) with a counter and dots; original photos only. */
export function Gallery({ images, title }: { images: string[]; title: string }) {
  const { width } = useWindowDimensions();
  const { t } = useI18n();
  const [index, setIndex] = useState(0);
  const w = Math.min(width, 720) - space.lg * 2;
  if (images.length === 0) return <ProductImage uri={null} label={title} height={w} />;
  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const i = Math.round(Math.abs(e.nativeEvent.contentOffset.x) / w);
    if (i !== index) setIndex(Math.max(0, Math.min(images.length - 1, i)));
  };
  return (
    <View>
      <FlatList
        data={images}
        keyExtractor={(src) => src}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={onScroll}
        scrollEventThrottle={32}
        style={{ width: w, borderRadius: radius.card }}
        renderItem={({ item, index: i }) => (
          <View style={[styles.slide, { width: w, height: w }]}>
            <Image
              source={{ uri: item }}
              width={960}
              style={StyleSheet.absoluteFill}
              contentFit="contain"
              transition={200}
              accessibilityLabel={t("a11y.galleryImage", { name: title, index: i + 1 })}
            />
          </View>
        )}
      />
      <View style={styles.counter} accessibilityLiveRegion="polite">
        <Txt variant="caption">{t("detail.photo", { index: index + 1, total: images.length })}</Txt>
      </View>
      {images.length > 1 ? (
        <View style={styles.dots} importantForAccessibility="no-hide-descendants">
          {images.map((src, i) => (
            <View key={src} style={[styles.dot, i === index && styles.dotOn]} />
          ))}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  slide: { backgroundColor: colors.pearl },
  counter: {
    position: "absolute",
    top: space.sm,
    end: space.sm,
    backgroundColor: colors.paper,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  dots: { flexDirection: "row", justifyContent: "center", gap: 6, marginTop: space.sm },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.line },
  dotOn: { width: 18, backgroundColor: colors.ink },
});
