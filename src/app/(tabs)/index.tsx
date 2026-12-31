import { useQuery } from "@tanstack/react-query";
import { useLocalSearchParams } from "expo-router";
import { useEffect, useRef } from "react";
import { StyleSheet, View } from "react-native";
import Animated, { useAnimatedRef } from "react-native-reanimated";
import { ScreenScroll } from "@/components/screen-scroll";
import { StoreFooter } from "@/components/shell/store-footer";
import { StoreHeader } from "@/components/shell/store-header";
import { Catalog } from "@/components/store/catalog";
import { BrandBand, H2, LineupBand, StoreTiles, StoreTitleRow, WhyBuy } from "@/components/store/home-sections";
import { MotionHero } from "@/components/store/motion-hero";
import { T } from "@/components/t";
import { useI18n } from "@/hooks/use-i18n";
import { api } from "@/lib/api/client";
import { colors, WRAP } from "@/lib/theme";

/**
 * Pakfon Store home: the website's /store on a phone, section for section — title and model row,
 * the hero with the phones, brands, "Find yours." tiles, every phone in the store, the lineup,
 * "Why buy from Pakfon." and the footer.
 */
export default function StoreHome() {
  const { t } = useI18n();
  const params = useLocalSearchParams<{ all?: string }>();
  const scrollRef = useAnimatedRef<Animated.ScrollView>();
  const catalogY = useRef(0);
  const stock = useQuery({ queryKey: ["store", "inStock"], queryFn: () => api.storePhones({ inStock: true, pageSize: 1 }) });
  const toCatalog = () => scrollRef.current?.scrollTo({ y: catalogY.current, animated: true });
  useEffect(() => {
    if (params.all) setTimeout(toCatalog, 300);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.all]);

  return (
    <ScreenScroll header={<StoreHeader search={false} />} scrollRef={scrollRef}>
      <StoreTitleRow onAll={toCatalog} />
      <View style={styles.hero}>
        <MotionHero onShop={toCatalog} />
      </View>
      <BrandBand />
      <StoreTiles />
      <View
        style={styles.catalogBand}
        onLayout={(e) => {
          catalogY.current = e.nativeEvent.layout.y;
        }}
      >
        <H2>{t("w.DaamStore.allTitle")}</H2>
        <T s={17} lh={25.5} ls={-0.352} c="slate" style={styles.count}>
          {t("w.DaamStore.inStockCount", { count: stock.data?.total ?? 0 })}
        </T>
        <Catalog />
      </View>
      <LineupBand onAll={toCatalog} />
      <WhyBuy />
      <View style={styles.footGap} />
      <StoreFooter />
    </ScreenScroll>
  );
}

const styles = StyleSheet.create({
  hero: { marginTop: 28 },
  catalogBand: { backgroundColor: colors.pearl, marginTop: 64, paddingTop: 64, paddingBottom: 90, paddingHorizontal: WRAP },
  count: { marginTop: 24 },
  footGap: { height: 80 },
});
