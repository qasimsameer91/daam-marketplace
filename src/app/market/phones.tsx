import { useLocalSearchParams } from "expo-router";
import { Check, ChevronDown, SlidersHorizontal } from "lucide-react-native";
import { useMemo, useState } from "react";
import { Modal, Pressable, StyleSheet, TextInput, View, useWindowDimensions } from "react-native";
import { MarketListingCard } from "@/components/market/listing-card";
import { PressScale, ScrollIn, StoreIn } from "@/components/motion/scroll-motion";
import { ScreenScroll } from "@/components/screen-scroll";
import { MarketFooter } from "@/components/shell/market-footer";
import { MarketHeader } from "@/components/shell/market-header";
import { ErrorState } from "@/components/states";
import { T } from "@/components/t";
import { useI18n } from "@/hooks/use-i18n";
import { usePaged } from "@/hooks/use-paged";
import { api } from "@/lib/api/client";
import type { ListingSort } from "@/lib/api/types";
import { colors, fonts } from "@/lib/theme";

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

/** Marketplace browse (website /phones): search, filters + sort, count and the 2-column grid. */
export default function MarketPhones() {
  const { t } = useI18n();
  const params = useLocalSearchParams<{ q?: string; brand?: string }>();
  const { width } = useWindowDimensions();
  const [draft, setDraft] = useState(one(params.q) ?? "");
  const [q, setQ] = useState(one(params.q) ?? "");
  const [brand, setBrand] = useState<string | null>(one(params.brand) ?? null);
  const [sort, setSort] = useState<ListingSort>("new");
  const [open, setOpen] = useState(false);
  const list = usePaged(["market", "browse", q, brand, sort], (page) =>
    api.listings({ q: q || undefined, brand: brand ?? undefined, sort, page, pageSize: 20 }),
  );
  const items = useMemo(() => list.data?.pages.flatMap((p) => p.items) ?? [], [list.data]);
  const cardW = (width - 40 - 16) / 2;
  const sorts: { v: ListingSort; label: string }[] = [
    { v: "new", label: t("w.Market.newest") },
    { v: "low", label: t("w.Market.low") },
    { v: "high", label: t("w.Market.high") },
    { v: "deals", label: t("w.Market.deals") },
  ];

  return (
    <ScreenScroll header={<MarketHeader />}>
      <View style={styles.main}>
        <TextInput
          value={draft}
          onChangeText={setDraft}
          onSubmitEditing={() => setQ(draft.trim())}
          placeholder={t("w.Market.searchPlaceholder")}
          placeholderTextColor={colors.slate}
          returnKeyType="search"
          style={styles.search}
          accessibilityLabel={t("w.Market.search")}
        />
        <View style={styles.bar}>
          <PressScale
            onPress={() => {
              setBrand(null);
              setQ("");
              setDraft("");
            }}
            accessibilityRole="button"
            style={styles.chip}
          >
            <SlidersHorizontal size={18} color={colors.ink} strokeWidth={2} />
            <T s={15} lh={22.5} w={600}>
              {t("w.Market.filters")}
            </T>
          </PressScale>
          <Pressable onPress={() => setOpen(true)} style={styles.chip} accessibilityRole="button" accessibilityLabel={t("w.Market.sort")}>
            <T s={14} lh={21}>
              {sorts.find((s) => s.v === sort)?.label}
            </T>
            <ChevronDown size={16} color={colors.ink} strokeWidth={2.4} />
          </Pressable>
        </View>
        <T s={15} lh={22.5} c="slate" style={styles.count}>
          {t("w.Market.results", { count: list.data?.pages[0]?.total ?? 0 })}
        </T>
        {list.isError ? (
          <ErrorState onRetry={() => void list.refetch()} />
        ) : (
          <View style={styles.grid}>
            {list.isPending
              ? [0, 1, 2, 3].map((i) => <View key={i} style={[styles.skel, { width: cardW, height: cardW + 200 }]} />)
              : items.map((l, i) =>
                  i < 8 ? (
                    <StoreIn key={l.id} index={i}>
                      <MarketListingCard l={l} width={cardW} soft browse />
                    </StoreIn>
                  ) : (
                    <ScrollIn key={l.id} col={i % 4}>
                      <MarketListingCard l={l} width={cardW} soft browse />
                    </ScrollIn>
                  ),
                )}
          </View>
        )}
        {list.hasNextPage ? (
          <View style={styles.moreRow}>
            <PressScale onPress={() => void list.fetchNextPage()} accessibilityRole="button" style={styles.more}>
              <T s={16} lh={24} w={700}>
                {t("w.DaamStore.loadMore")}
              </T>
            </PressScale>
          </View>
        ) : null}
      </View>
      <MarketFooter />
      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <Pressable style={styles.scrim} onPress={() => setOpen(false)}>
          <View style={styles.sheet}>
            {sorts.map((s) => (
              <Pressable
                key={s.v}
                onPress={() => {
                  setSort(s.v);
                  setOpen(false);
                }}
                style={styles.option}
                accessibilityRole="button"
              >
                <T s={15} lh={22} w={s.v === sort ? 600 : 400}>
                  {s.label}
                </T>
                {s.v === sort ? <Check size={18} color={colors.ink} strokeWidth={2} /> : null}
              </Pressable>
            ))}
          </View>
        </Pressable>
      </Modal>
    </ScreenScroll>
  );
}

const styles = StyleSheet.create({
  main: { paddingHorizontal: 20, paddingTop: 28, paddingBottom: 64 },
  search: {
    height: 48,
    borderRadius: 980,
    backgroundColor: colors.pearl,
    paddingHorizontal: 20,
    fontFamily: fonts.sans,
    fontSize: 16,
    color: colors.ink,
  },
  bar: { marginTop: 12, flexDirection: "row", justifyContent: "center", gap: 8 },
  chip: {
    minHeight: 48,
    paddingHorizontal: 20,
    borderRadius: 980,
    backgroundColor: colors.pearl,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  count: { marginTop: 20 },
  grid: { marginTop: 18, flexDirection: "row", flexWrap: "wrap", gap: 16 },
  skel: { borderRadius: 20, backgroundColor: colors.mist },
  moreRow: { marginTop: 32, alignItems: "center" },
  more: { backgroundColor: colors.paper, borderWidth: 1, borderColor: colors.line, borderRadius: 980, paddingVertical: 12, paddingHorizontal: 24 },
  scrim: { flex: 1, backgroundColor: colors.scrim, justifyContent: "flex-end" },
  sheet: { backgroundColor: colors.paper, borderTopLeftRadius: 22, borderTopRightRadius: 22, paddingVertical: 12, paddingBottom: 32 },
  option: { minHeight: 52, paddingHorizontal: 22, flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
});
