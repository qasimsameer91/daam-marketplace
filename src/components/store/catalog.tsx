import { useQuery } from "@tanstack/react-query";
import { router } from "expo-router";
import { Image } from "@/components/remote-image";
import { Check, ChevronDown, Search, ShoppingCart, SlidersHorizontal } from "lucide-react-native";
import { useMemo, useState } from "react";
import { Modal, Pressable, ScrollView, StyleSheet, TextInput, View, useWindowDimensions } from "react-native";
import { PressScale, ScrollIn, StoreIn } from "@/components/motion/scroll-motion";
import { T } from "@/components/t";
import { useCart } from "@/hooks/use-cart";
import { useI18n } from "@/hooks/use-i18n";
import { usePaged } from "@/hooks/use-paged";
import { api } from "@/lib/api/client";
import type { StorePhoneSummary, StoreSort } from "@/lib/api/types";
import { formatPKR } from "@/lib/domain/pricing";
import { bandRange, PRICE_BANDS, type PriceBandId } from "@/lib/domain/price-bands";
import { colors, fonts, WRAP } from "@/lib/theme";

export const STORE_PAGE = 24;

const BAND_LABEL: Record<PriceBandId, string> = {
  u30: "w.DaamStore.filterPriceU30",
  "30-60": "w.DaamStore.filterPrice30to60",
  "60-100": "w.DaamStore.filterPrice60to100",
  "100-200": "w.DaamStore.filterPrice100to200",
  "200p": "w.DaamStore.filterPrice200p",
};

export function priceLabel(t: (k: string) => string, p: { pricePkr: number }) {
  return p.pricePkr > 0 ? formatPKR(p.pricePkr) : t("w.DaamStore.priceSoon");
}

/** `CardSpecLine`: storage · battery · screen, grey 12 px, one line. */
export function SpecLine({ specs, style }: { specs: StorePhoneSummary["specs"]; style?: object }) {
  const parts = [specs.storage, specs.battery, specs.screen].filter(Boolean) as string[];
  if (parts.length === 0) return null;
  return (
    <T s={12} lh={16.5} ls={-0.352} c="grey" numberOfLines={1} style={style}>
      {parts.join(" · ")}
    </T>
  );
}

/** Cut-out phone photo on white (the website's `.store-photo`: contain, 8% padding). */
export function CutoutPhoto({ uri, padding }: { uri: string | null; padding: number }) {
  if (!uri) {
    return (
      <View style={[styles.fill, styles.center]}>
        <T s={26} lh={39} c="slate">
          ⌁
        </T>
      </View>
    );
  }
  return (
    <View style={[styles.fill, { padding }, styles.photoFilter]}>
      <Image source={uri} style={styles.fill} contentFit="contain" transition={200} />
    </View>
  );
}

/* ---------------- product cards ---------------- */

function useCartActions(p: StorePhoneSummary) {
  const cart = useCart();
  const item = { id: p.slugId, name: p.name, pricePkr: p.pricePkr, image: p.image, webPath: p.webPath };
  return {
    inCart: cart.has(p.slugId),
    add: () => cart.add(item),
    buy: () => {
      cart.add(item);
      router.navigate("/cart");
    },
  };
}

export function openPhone(p: { slugId: string }) {
  router.push({ pathname: "/phone/[slugId]", params: { slugId: p.slugId } });
}

/** "Hot right now" card: 180 px, square photo, name, spec line and the lime price tag. */
export function HotCard({ p }: { p: StorePhoneSummary }) {
  const { t } = useI18n();
  return (
    <PressScale scaleTo={0.98} onPress={() => openPhone(p)} accessibilityRole="link" style={styles.hot}>
      <View style={styles.hotImg}>
        <CutoutPhoto uri={p.image} padding={14.4} />
      </View>
      <View style={styles.hotBody}>
        <T s={15} lh={22.5} w={700} ls={-0.352} numberOfLines={1}>
          {p.name}
        </T>
        <SpecLine specs={p.specs} style={styles.mt2} />
        <View style={styles.tag}>
          <T s={14} lh={21} w={700} ls={-0.352}>
            {priceLabel(t, p)}
          </T>
        </View>
      </View>
    </PressScale>
  );
}

/** Store grid card (`StoreProductCard` in the store's Apple-style frame). */
export function GridCard({ p, width }: { p: StorePhoneSummary; width: number }) {
  const { t } = useI18n();
  const { inCart, add, buy } = useCartActions(p);
  return (
    <View style={[styles.card, { width }]}>
      <Pressable onPress={() => openPhone(p)} style={[styles.cardImg, { height: (width * 3) / 4 }]} accessibilityLabel={p.name}>
        <CutoutPhoto uri={p.image} padding={0.08 * width} />
        {p.comingSoon ? (
          <View style={[styles.badge, styles.badgeLime]}>
            <T s={11} lh={14} w={700}>
              {t("w.DaamStore.comingSoon")}
            </T>
          </View>
        ) : !p.available ? (
          <View style={[styles.badge, styles.badgeDanger]}>
            <T s={11} lh={14} w={700} c="dangerInk">
              {t("w.DaamStore.notAvailable")}
            </T>
          </View>
        ) : null}
      </Pressable>
      <View style={styles.cardBody}>
        <Pressable onPress={() => openPhone(p)} accessibilityRole="link">
          <T s={16} lh={20} w={700} ls={-0.3}>
            {p.name}
          </T>
        </Pressable>
        <SpecLine specs={p.specs} style={styles.mt4} />
        <T s={17} lh={25.5} w={500} ls={-0.352} style={styles.mt9}>
          {priceLabel(t, p)}
        </T>
        <View style={styles.actions}>
          {p.available ? (
            <>
              <PressScale
                onPress={add}
                disabled={inCart}
                accessibilityRole="button"
                style={[styles.action, inCart ? styles.actionDone : styles.actionPlum]}
              >
                {inCart ? <Check size={14} color={colors.ink} strokeWidth={2} /> : <ShoppingCart size={14} color={colors.paper} strokeWidth={2} />}
                <T s={12.5} lh={18.75} w={500} ls={-0.352} c={inCart ? "ink" : "paper"}>
                  {inCart ? t("w.DaamStore.inCart") : t("w.DaamStore.addToCart")}
                </T>
              </PressScale>
              <PressScale onPress={buy} accessibilityRole="button" style={[styles.action, styles.actionLime]}>
                <T s={12.5} lh={18.75} w={500} ls={-0.352}>
                  {t("w.DaamStore.buyNow")}
                </T>
              </PressScale>
            </>
          ) : (
            <View style={[styles.action, styles.actionOff]}>
              <T s={12.5} lh={18.75} w={700} c="slate" align="center">
                {p.comingSoon ? t("w.DaamStore.availableSoon") : t("w.DaamStore.notAvailable")}
              </T>
            </View>
          )}
        </View>
      </View>
    </View>
  );
}

/* ---------------- the catalogue ---------------- */

export interface CatalogFilters {
  q: string;
  brand: string | null;
  sort: StoreSort;
  band: PriceBandId | null;
  fiveG: boolean;
}
export const NO_FILTERS: CatalogFilters = { q: "", brand: null, sort: "default", band: null, fiveG: false };

/**
 * The store's catalogue (`DaamStore`): big search, sort, filter pills, "Hot right now" strip and
 * the 2-column grid with "Show more".
 */
export function Catalog({ initial = NO_FILTERS, brandName }: { initial?: CatalogFilters; brandName?: string }) {
  const { t } = useI18n();
  const { width } = useWindowDimensions();
  const [f, setF] = useState<CatalogFilters>(initial);
  const [draft, setDraft] = useState(initial.q);
  const [sortOpen, setSortOpen] = useState(false);
  const cardW = (width - 2 * WRAP - 16) / 2;

  const list = usePaged(["store", "catalog", f.q, f.brand, f.sort, f.band], (page) =>
    api.storePhones({
      q: f.q || undefined,
      brand: f.brand ?? undefined,
      sort: f.sort,
      ...bandRange(f.band),
      page,
      pageSize: STORE_PAGE,
    }),
  );
  const hot = useQuery({
    queryKey: ["store", "hot"],
    queryFn: () => api.storePhones({ inStock: true, sort: "high", pageSize: 8 }),
  });
  const phones = useMemo(() => {
    const all = list.data?.pages.flatMap((p) => p.items) ?? [];
    return f.fiveG ? all.filter((p) => p.fiveG) : all;
  }, [list.data, f.fiveG]);
  const total = f.fiveG ? phones.length : (list.data?.pages[0]?.total ?? 0);
  const showHot = !f.q && !f.brand && f.sort === "default" && !f.band && !f.fiveG;
  const sorts: { v: StoreSort; label: string }[] = [
    { v: "default", label: f.q ? t("w.DaamStore.bestMatch") : t("w.DaamStore.hotDeals") },
    { v: "low", label: t("w.DaamStore.priceLow") },
    { v: "high", label: t("w.DaamStore.priceHigh") },
    { v: "new", label: t("w.DaamStore.sortNewest") },
  ];

  return (
    <View>
      {/* search */}
      <View style={styles.search}>
        <Search size={20} color={colors.ink} strokeWidth={2} style={styles.searchIcon} />
        <TextInput
          value={draft}
          onChangeText={setDraft}
          onSubmitEditing={() => setF((x) => ({ ...x, q: draft.trim() }))}
          placeholder={t("w.DaamStore.searchPlaceholder")}
          placeholderTextColor={colors.slate}
          returnKeyType="search"
          style={styles.input}
          accessibilityLabel={t("w.DaamStore.searchLabel")}
        />
        <PressScale
          onPress={() => setF((x) => ({ ...x, q: draft.trim() }))}
          accessibilityRole="button"
          accessibilityLabel={t("w.DaamStore.searchSubmit")}
          style={styles.searchBtn}
        >
          <Search size={16} color={colors.ink} strokeWidth={2} />
        </PressScale>
      </View>

      {/* sort */}
      <View style={styles.sortRow}>
        <T s={13} lh={19.5} w={600} ls={-0.352}>
          {t("w.DaamStore.sortLabel")}:
        </T>
        <Pressable onPress={() => setSortOpen(true)} style={styles.select} accessibilityRole="button">
          <T s={13} lh={16} w={600} ls={-0.352} numberOfLines={1} style={styles.flex1}>
            {sorts.find((s) => s.v === f.sort)?.label}
          </T>
          <ChevronDown size={16} color={colors.ink} strokeWidth={2.4} />
        </Pressable>
      </View>

      {/* filter pills */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.pillsBleed} contentContainerStyle={styles.pills}>
        <PressScale onPress={() => setF(NO_FILTERS)} accessibilityRole="button" style={styles.pill}>
          <SlidersHorizontal size={15} color={colors.ink} strokeWidth={2} />
          <T s={13} lh={13} w={500} ls={-0.352}>
            {t("w.DaamStore.filtersTitle")}
          </T>
        </PressScale>
        <PressScale
          onPress={() => setF((x) => ({ ...x, fiveG: !x.fiveG }))}
          accessibilityRole="button"
          accessibilityState={{ selected: f.fiveG }}
          style={[styles.pill, f.fiveG && styles.pillOn]}
        >
          <T s={13} lh={13} w={500} ls={-0.352}>
            {t("w.DaamStore.filter5g")}
          </T>
        </PressScale>
        {PRICE_BANDS.map((b) => (
          <PressScale
            key={b.id}
            onPress={() => setF((x) => ({ ...x, band: x.band === b.id ? null : b.id }))}
            accessibilityRole="button"
            accessibilityState={{ selected: f.band === b.id }}
            style={[styles.pill, f.band === b.id && styles.pillOn]}
          >
            <T s={13} lh={13} w={500} ls={-0.352}>
              {t(BAND_LABEL[b.id])}
            </T>
          </PressScale>
        ))}
      </ScrollView>

      {/* hot strip */}
      {showHot && (hot.data?.items.length ?? 0) > 0 ? (
        <View style={styles.hotSec}>
          <T s={22} lh={33} w={600} ls={-0.44} h>
            🔥 {t("w.DaamStore.hotDeals")}
          </T>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.pillsBleed} contentContainerStyle={styles.hotRow}>
            {hot.data!.items.map((p, i) => (
              <StoreIn key={p.id} index={i}>
                <HotCard p={p} />
              </StoreIn>
            ))}
          </ScrollView>
        </View>
      ) : null}

      {/* grid */}
      <T s={22} lh={33} w={600} ls={-0.44} h style={styles.gridTitle}>
        {brandName ?? t("w.DaamStore.topModels")}{" "}
        <T s={22} lh={33} w={600} ls={-0.44} c="slate" h>
          ({t("w.DaamStore.results", { count: total })})
        </T>
      </T>
      {list.isPending ? (
        <View style={styles.grid}>
          {[0, 1, 2, 3].map((i) => (
            <View key={i} style={[styles.card, styles.skeleton, { width: cardW, height: 330 }]} />
          ))}
        </View>
      ) : list.isError ? (
        <View style={styles.empty}>
          <T s={14} lh={20} c="slate">
            {t("states.errorTitle")}
          </T>
          <Pressable onPress={() => void list.refetch()} style={styles.more}>
            <T s={16} lh={24} w={700}>
              {t("app.retry")}
            </T>
          </Pressable>
        </View>
      ) : phones.length === 0 ? (
        <View style={styles.empty}>
          <T s={14} lh={20} c="slate">
            {t("w.DaamStore.noResults")}
          </T>
        </View>
      ) : (
        <>
          <View style={styles.grid}>
            {phones.map((p, i) =>
              i < 8 ? (
                <StoreIn key={p.id} index={i} style={styles.cell}>
                  <GridCard p={p} width={cardW} />
                </StoreIn>
              ) : (
                <ScrollIn key={p.id} col={i % 4} style={styles.cell}>
                  <GridCard p={p} width={cardW} />
                </ScrollIn>
              ),
            )}
          </View>
          {list.hasNextPage ? (
            <View style={styles.moreRow}>
              <PressScale
                onPress={() => void list.fetchNextPage()}
                disabled={list.isFetchingNextPage}
                accessibilityRole="button"
                style={styles.more}
              >
                <T s={16} lh={24} w={700} ls={-0.352}>
                  {t("w.DaamStore.loadMore")}
                </T>
              </PressScale>
            </View>
          ) : null}
        </>
      )}

      <Modal visible={sortOpen} transparent animationType="fade" onRequestClose={() => setSortOpen(false)}>
        <Pressable style={styles.scrim} onPress={() => setSortOpen(false)}>
          <View style={styles.sheet}>
            {sorts.map((s) => (
              <Pressable
                key={s.v}
                onPress={() => {
                  setF((x) => ({ ...x, sort: s.v }));
                  setSortOpen(false);
                }}
                style={styles.option}
                accessibilityRole="button"
                accessibilityState={{ selected: s.v === f.sort }}
              >
                <T s={15} lh={22} w={s.v === f.sort ? 600 : 400}>
                  {s.label}
                </T>
                {s.v === f.sort ? <Check size={18} color={colors.ink} strokeWidth={2} /> : null}
              </Pressable>
            ))}
          </View>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { width: "100%", height: "100%" },
  flex1: { flex: 1 },
  center: { alignItems: "center", justifyContent: "center" },
  photoFilter: { filter: [{ brightness: 1.11 }, { contrast: 1.06 }] },
  mt2: { marginTop: 2 },
  mt4: { marginTop: 4 },
  mt9: { marginTop: 9 },
  tag: { marginTop: 4, alignSelf: "flex-start", backgroundColor: colors.lime, borderRadius: 7, paddingHorizontal: 6, paddingVertical: 2 },
  hot: { width: 180, backgroundColor: colors.paper, borderRadius: 22, overflow: "hidden" },
  hotImg: { width: 180, height: 180, backgroundColor: colors.paper },
  hotBody: { padding: 12 },
  card: { backgroundColor: colors.paper, borderRadius: 22, overflow: "hidden", flex: 1 },
  cardImg: { width: "100%", backgroundColor: colors.paper },
  cardBody: { flex: 1, paddingHorizontal: 13, paddingTop: 12, paddingBottom: 13 },
  badge: { position: "absolute", top: 10, start: 10, paddingHorizontal: 8, paddingVertical: 3, borderWidth: 1.5, borderColor: colors.line },
  badgeLime: { backgroundColor: colors.lime },
  badgeDanger: { backgroundColor: colors.danger },
  actions: { marginTop: "auto", paddingTop: 19, gap: 6 },
  action: {
    minHeight: 40,
    borderRadius: 980,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
    paddingHorizontal: 8,
  },
  actionPlum: { backgroundColor: colors.plum },
  actionLime: { backgroundColor: colors.lime },
  actionDone: { backgroundColor: colors.success },
  actionOff: { borderWidth: 1, borderColor: colors.line, borderStyle: "dashed", backgroundColor: colors.pearl },
  search: {
    marginTop: 20,
    height: 56,
    borderRadius: 980,
    backgroundColor: colors.paper,
    flexDirection: "row",
    alignItems: "center",
    paddingStart: 16,
    paddingEnd: 6,
    gap: 8,
    boxShadow: "0px 1px 0px 0px rgba(0,0,0,0.04)",
  },
  searchIcon: { opacity: 0.6 },
  input: { flex: 1, fontFamily: fonts.sans, fontSize: 16, color: colors.ink, paddingVertical: 14, letterSpacing: -0.352 },
  searchBtn: {
    width: 42,
    height: 44,
    borderRadius: 980,
    backgroundColor: colors.lime,
    borderWidth: 1,
    borderColor: colors.line,
    alignItems: "center",
    justifyContent: "center",
  },
  sortRow: { marginTop: 16, flexDirection: "row", justifyContent: "flex-end", alignItems: "center", gap: 8 },
  select: {
    width: 146,
    height: 44,
    borderRadius: 12,
    backgroundColor: colors.paper,
    paddingStart: 16,
    paddingEnd: 6,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  pillsBleed: { marginHorizontal: -WRAP },
  pills: { paddingHorizontal: WRAP, gap: 8, marginTop: 20 },
  pill: {
    height: 42,
    borderRadius: 999,
    backgroundColor: colors.pill,
    paddingHorizontal: 15,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  pillOn: { backgroundColor: colors.lime },
  hotSec: { marginTop: 30 },
  hotRow: { paddingHorizontal: WRAP, gap: 16, paddingTop: 16, paddingBottom: 8 },
  gridTitle: { marginTop: 32, marginBottom: 16 },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 16 },
  cell: { flexDirection: "row" },
  skeleton: { backgroundColor: colors.mist },
  empty: { backgroundColor: colors.paper, padding: 24, gap: 12, alignItems: "flex-start" },
  moreRow: { marginTop: 32, alignItems: "center" },
  more: {
    backgroundColor: colors.paper,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 980,
    paddingVertical: 12,
    paddingHorizontal: 24,
  },
  scrim: { flex: 1, backgroundColor: colors.scrim, justifyContent: "flex-end" },
  sheet: { backgroundColor: colors.paper, borderTopLeftRadius: 22, borderTopRightRadius: 22, paddingVertical: 12, paddingBottom: 32 },
  option: { minHeight: 52, paddingHorizontal: 22, flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
});
