import { useQuery } from "@tanstack/react-query";
import { router } from "expo-router";
import { Image } from "@/components/remote-image";
import { StyleSheet, View, useWindowDimensions } from "react-native";
import { PressScale, ScrollIn, StoreIn } from "@/components/motion/scroll-motion";
import { ScreenScroll } from "@/components/screen-scroll";
import { StoreFooter } from "@/components/shell/store-footer";
import { StoreHeader } from "@/components/shell/store-header";
import { ErrorState } from "@/components/states";
import { T } from "@/components/t";
import { useI18n } from "@/hooks/use-i18n";
import { api } from "@/lib/api/client";
import { brandTileImage } from "@/lib/store-config";
import { colors, WRAP } from "@/lib/theme";

/** Store "Brands" tab (website /store/brands): every brand with stock and its phone count. */
export default function BrandsScreen() {
  const { t } = useI18n();
  const { width } = useWindowDimensions();
  const tileW = (width - 2 * WRAP - 16) / 2;
  const brands = useQuery({ queryKey: ["brands"], queryFn: () => api.brands() });
  const tiles = (brands.data?.phones ?? []).filter((b) => b.storeCount > 0).sort((a, b) => b.storeCount - a.storeCount);
  return (
    <ScreenScroll header={<StoreHeader />}>
      <View style={styles.main}>
        <T s={40} lh={41.6} w={600} ls={-1.2} h accessibilityRole="header">
          {t("w.DaamStore.brandsTitle")}
        </T>
        {brands.isError ? (
          <ErrorState onRetry={() => void brands.refetch()} />
        ) : (
          <View style={styles.grid}>
            {brands.isPending
              ? [0, 1, 2, 3].map((i) => <View key={i} style={[styles.tile, styles.skel, { width: tileW }]} />)
              : tiles.map((b, i) => {
                  const Wrap = i < 8 ? StoreIn : ScrollIn;
                  return (
                    <Wrap key={b.slug} {...(i < 8 ? { index: i } : { col: i % 4 })}>
                      <PressScale
                        scaleTo={0.98}
                        onPress={() => router.push({ pathname: "/store", params: { brand: b.slug } })}
                        accessibilityRole="link"
                        style={[styles.tile, { width: tileW }]}
                      >
                        <View style={styles.img}>
                          <BrandImage slug={b.slug} name={b.name} />
                        </View>
                        <T s={13} lh={19.5} w={500} ls={-0.352} align="center" style={styles.name}>
                          {b.name}
                        </T>
                        <T s={13} lh={19.5} ls={-0.352} c="slate" align="center" style={styles.meta}>
                          {t("w.DaamStore.brandCount", { count: b.storeCount })}
                        </T>
                      </PressScale>
                    </Wrap>
                  );
                })}
          </View>
        )}
      </View>
      <StoreFooter />
    </ScreenScroll>
  );
}

/** Muse's brand tile, else the brand's first store phone (as the website does). */
function BrandImage({ slug, name }: { slug: string; name: string }) {
  const tile = brandTileImage(slug);
  const cover = useQuery({
    queryKey: ["brand-cover", slug],
    queryFn: () => api.storePhones({ brand: slug, pageSize: 1 }),
    enabled: !tile,
  });
  const src = tile ?? cover.data?.items[0]?.image ?? null;
  if (!src) {
    return (
      <T s={40} lh={48} w={600} c="slate" align="center">
        {name.charAt(0)}
      </T>
    );
  }
  return <Image source={src} style={styles.fill} contentFit="contain" />;
}

const styles = StyleSheet.create({
  main: { paddingTop: 40, paddingHorizontal: WRAP, paddingBottom: 120 },
  grid: { marginTop: 28, flexDirection: "row", flexWrap: "wrap", gap: 16 },
  tile: {
    backgroundColor: colors.pearl,
    borderRadius: 24,
    paddingTop: 26,
    paddingHorizontal: 16,
    paddingBottom: 22,
    alignItems: "center",
    minHeight: 231,
  },
  skel: { backgroundColor: colors.mist },
  img: { width: 120, height: 120, alignItems: "center", justifyContent: "center" },
  fill: { width: "100%", height: "100%" },
  name: { marginTop: 12 },
  meta: { marginTop: 12 },
});
