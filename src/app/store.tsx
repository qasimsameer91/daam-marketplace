import { useQuery } from "@tanstack/react-query";
import { Stack, useLocalSearchParams } from "expo-router";
import { StyleSheet, View } from "react-native";
import { ScreenScroll } from "@/components/screen-scroll";
import { StoreFooter } from "@/components/shell/store-footer";
import { StoreHeader } from "@/components/shell/store-header";
import { Catalog, NO_FILTERS } from "@/components/store/catalog";
import { T } from "@/components/t";
import { useI18n } from "@/hooks/use-i18n";
import { api } from "@/lib/api/client";
import type { StoreSort } from "@/lib/api/types";
import { colors, WRAP } from "@/lib/theme";

const SORTS: readonly StoreSort[] = ["default", "low", "high", "new"];
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

/** Store with a brand, sort or search picked (website /store?brand=…): straight to the phones. */
export default function StoreResults() {
  const { t } = useI18n();
  const params = useLocalSearchParams<{ brand?: string; sort?: string; q?: string }>();
  const brand = one(params.brand) || null;
  const sortParam = one(params.sort) as StoreSort | undefined;
  const sort = sortParam && SORTS.includes(sortParam) ? sortParam : "default";
  const q = (one(params.q) ?? "").slice(0, 80);
  const stock = useQuery({ queryKey: ["store", "inStock"], queryFn: () => api.storePhones({ inStock: true, pageSize: 1 }) });
  const brands = useQuery({ queryKey: ["brands"], queryFn: () => api.brands(), enabled: !!brand });
  const brandName = brand ? brands.data?.phones.find((b) => b.slug === brand)?.name : undefined;
  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <ScreenScroll header={<StoreHeader />}>
        <View style={styles.main}>
          <T s={40} lh={41.6} w={600} ls={-1.2} h accessibilityRole="header">
            {t("w.DaamStore.storeName")}
          </T>
          <T s={17} lh={25.5} ls={-0.352} c="slate" style={styles.count}>
            {t("w.DaamStore.inStockCount", { count: stock.data?.total ?? 0 })}
          </T>
          <Catalog key={`${brand}|${sort}|${q}`} initial={{ ...NO_FILTERS, brand, sort, q }} brandName={brandName} />
        </View>
        <StoreFooter />
      </ScreenScroll>
    </>
  );
}

const styles = StyleSheet.create({
  main: { paddingTop: 40, paddingHorizontal: WRAP, paddingBottom: 90, backgroundColor: colors.paper },
  count: { marginTop: 12 },
});
