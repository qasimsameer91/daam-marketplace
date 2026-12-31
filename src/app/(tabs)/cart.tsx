import { useQuery } from "@tanstack/react-query";
import { router } from "expo-router";
import { ExternalLink, ShoppingCart, X } from "lucide-react-native";
import { Pressable, StyleSheet, View, useWindowDimensions } from "react-native";
import { PressScale, StoreIn } from "@/components/motion/scroll-motion";
import { ScreenScroll } from "@/components/screen-scroll";
import { StoreFooter } from "@/components/shell/store-footer";
import { StoreHeader } from "@/components/shell/store-header";
import { CutoutPhoto, openPhone, priceLabel } from "@/components/store/catalog";
import { T } from "@/components/t";
import { useCart } from "@/hooks/use-cart";
import { useI18n } from "@/hooks/use-i18n";
import { useOpenWeb } from "@/hooks/use-open-web";
import { api } from "@/lib/api/client";
import { cartTotal } from "@/lib/domain/cart";
import { formatPKR } from "@/lib/domain/pricing";
import { colors } from "@/lib/theme";

/**
 * Cart (website /store/cart). Checkout is on the website in v1, so each phone in the cart opens
 * its page on the website to buy it there. Empty: the website's empty cart and "Hot right now".
 */
export default function CartScreen() {
  const { t } = useI18n();
  const cart = useCart();
  const openWeb = useOpenWeb();
  const { width } = useWindowDimensions();
  const cardW = (width - 40 - 16) / 2;
  const hot = useQuery({
    queryKey: ["store", "hot4"],
    queryFn: () => api.storePhones({ inStock: true, sort: "high", pageSize: 4 }),
  });
  const items = cart.items;
  return (
    <ScreenScroll header={<StoreHeader />}>
      <View style={styles.main}>
        <T s={34} lh={51} w={600} ls={-0.68} h accessibilityRole="header" style={styles.h1}>
          {t("w.DaamStore.cartTitle")}
          {items.length > 0 ? (
            <T s={15} lh={20} w={600} c="slate">
              {"  "}
              {t("w.DaamStore.itemsCount", { count: items.length })}
            </T>
          ) : null}
        </T>
        {items.length === 0 ? (
          <StoreIn style={styles.empty}>
            <View style={styles.emptyIcon}>
              <ShoppingCart size={32} strokeWidth={1.6} color={colors.ink} />
            </View>
            <T s={22} lh={28} w={800} ls={-0.4} align="center">
              {t("w.DaamStore.cartEmpty")}
            </T>
            <T s={14} lh={21} ls={-0.352} align="center" style={styles.hint}>
              {t("w.DaamStore.cartEmptyHint")}
            </T>
            <PressScale onPress={() => router.navigate("/")} accessibilityRole="link" style={styles.browse}>
              <T s={16} lh={24} w={700} ls={-0.352}>
                {t("w.DaamStore.continueShopping")}
              </T>
            </PressScale>
          </StoreIn>
        ) : (
          <View style={styles.lines}>
            {items.map((it, i) => (
              <StoreIn key={it.id} index={i} style={styles.line}>
                <Pressable onPress={() => openPhone({ slugId: it.id })} style={styles.lineImg}>
                  <CutoutPhoto uri={it.image} padding={6} />
                </Pressable>
                <View style={styles.lineBody}>
                  <T s={15} lh={20} w={700} numberOfLines={2}>
                    {it.name}
                  </T>
                  <T s={15} lh={22} w={700}>
                    {it.pricePkr > 0 ? formatPKR(it.pricePkr) : t("w.DaamStore.priceSoon")}
                  </T>
                  <PressScale onPress={() => openWeb(it.webPath)} accessibilityRole="link" style={styles.buyWeb}>
                    <T s={13} lh={18} w={600}>
                      {t("store.buyOnWeb")}
                    </T>
                    <ExternalLink size={14} color={colors.ink} strokeWidth={2} />
                  </PressScale>
                </View>
                <Pressable
                  onPress={() => cart.remove(it.id)}
                  accessibilityRole="button"
                  accessibilityLabel={t("w.DaamStore.remove")}
                  style={styles.remove}
                >
                  <X size={18} color={colors.slate} strokeWidth={2} />
                </Pressable>
              </StoreIn>
            ))}
            <View style={styles.summary}>
              <View style={styles.totalRow}>
                <T s={17} lh={24} w={800}>
                  {t("w.DaamStore.cartTotal")}
                </T>
                <View style={styles.totalTag}>
                  <T s={20} lh={28} w={800}>
                    {formatPKR(cartTotal(items))}
                  </T>
                </View>
              </View>
              <T s={13} lh={19.5} c="slate">
                {t("store.buyNote")}
              </T>
            </View>
          </View>
        )}

        {(hot.data?.items.length ?? 0) > 0 ? (
          <View style={styles.hotSec}>
            <T s={18} lh={27} w={600} ls={-0.36} h style={styles.hotTitle}>
              {t("w.DaamStore.hotDeals")}
            </T>
            <View style={styles.grid}>
              {hot.data!.items.map((p, i) => (
                <StoreIn key={p.id} index={i}>
                  <PressScale scaleTo={0.98} onPress={() => openPhone(p)} accessibilityRole="link" style={[styles.card, { width: cardW }]}>
                    <View style={[styles.cardImg, { height: cardW }]}>
                      <CutoutPhoto uri={p.image} padding={0} />
                    </View>
                    <View style={styles.cardBody}>
                      <T s={15} lh={18.75} w={700} numberOfLines={2}>
                        {p.name}
                      </T>
                      <View style={styles.tag}>
                        <T s={14} lh={21} w={700}>
                          {priceLabel(t, p)}
                        </T>
                      </View>
                    </View>
                  </PressScale>
                </StoreIn>
              ))}
            </View>
          </View>
        ) : null}
      </View>
      <StoreFooter />
    </ScreenScroll>
  );
}

const styles = StyleSheet.create({
  main: { paddingHorizontal: 20, paddingTop: 40, paddingBottom: 96 },
  h1: { marginBottom: 24 },
  empty: { alignItems: "center", gap: 16, paddingHorizontal: 24, paddingVertical: 48, backgroundColor: colors.paper },
  emptyIcon: { width: 64, height: 64, backgroundColor: colors.lime, alignItems: "center", justifyContent: "center" },
  hint: { maxWidth: 420 },
  browse: { minHeight: 48, paddingHorizontal: 24, borderRadius: 980, backgroundColor: colors.lime, justifyContent: "center" },
  lines: { gap: 12 },
  line: { flexDirection: "row", gap: 12, padding: 12, borderRadius: 22, backgroundColor: colors.pearl },
  lineImg: { width: 88, height: 88, borderRadius: 14, overflow: "hidden", backgroundColor: colors.paper },
  lineBody: { flex: 1, gap: 4 },
  buyWeb: {
    marginTop: 6,
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    minHeight: 40,
    paddingHorizontal: 14,
    borderRadius: 980,
    backgroundColor: colors.lime,
  },
  remove: { width: 44, height: 44, alignItems: "center", justifyContent: "center" },
  summary: { marginTop: 12, gap: 12, padding: 20, borderRadius: 22, backgroundColor: colors.pearl },
  totalRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "baseline" },
  totalTag: { backgroundColor: colors.lime, paddingHorizontal: 8, paddingVertical: 2 },
  hotSec: { marginTop: 40 },
  hotTitle: { marginBottom: 16 },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 16 },
  card: { backgroundColor: colors.paper },
  cardImg: { backgroundColor: colors.paper, borderBottomWidth: 1, borderBottomColor: colors.line },
  cardBody: { padding: 12, gap: 8 },
  tag: { alignSelf: "flex-start", backgroundColor: colors.lime, paddingHorizontal: 6, paddingVertical: 2, borderRadius: 7 },
});
