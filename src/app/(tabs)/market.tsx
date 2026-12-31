import { useQuery } from "@tanstack/react-query";
import { router, useLocalSearchParams } from "expo-router";
import { useMemo, useState } from "react";
import { StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ListingCard } from "@/components/cards";
import {
  activeCount,
  bandLabel,
  EMPTY_FILTERS,
  FilterSheet,
  type FilterState,
} from "@/components/filter-sheet";
import { ListToolbar, type ActiveChip } from "@/components/list-toolbar";
import { ProductGrid } from "@/components/product-grid";
import { SampleDataNote } from "@/components/sample-data-note";
import { SearchBarButton } from "@/components/search-bar-button";
import { Txt } from "@/components/txt";
import { useI18n } from "@/hooks/use-i18n";
import { PAGE_SIZE, usePaged } from "@/hooks/use-paged";
import { api } from "@/lib/api/client";
import type { ListingSort, PhoneCondition } from "@/lib/api/types";
import { bandRange } from "@/lib/domain/price-bands";
import type { PtaStatus } from "@/lib/domain/pta";
import { colors, space } from "@/lib/theme";

const SORTS = ["new", "low", "high", "deals"] as const;

export default function MarketScreen() {
  const { t } = useI18n();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ q?: string; brand?: string }>();
  const [filters, setFilters] = useState<FilterState>(EMPTY_FILTERS);
  const [q, setQ] = useState<string | undefined>(undefined);
  const [sheet, setSheet] = useState(false);

  // ?q= and ?brand= from Search / Home, applied when they change.
  const paramKey = `${params.q ?? ""}|${params.brand ?? ""}`;
  const [seenParams, setSeenParams] = useState<string | null>(null);
  if (seenParams !== paramKey) {
    setSeenParams(paramKey);
    setQ(typeof params.q === "string" && params.q ? params.q : undefined);
    if (typeof params.brand === "string" && params.brand)
      setFilters((f) => ({ ...f, brand: params.brand ?? null }));
  }

  const brands = useQuery({ queryKey: ["brands"], queryFn: () => api.brands() });
  const brandOptions = useMemo(
    () =>
      (brands.data?.phones ?? [])
        .filter((b) => b.listingCount > 0)
        .map((b) => ({ slug: b.slug, name: b.name })),
    [brands.data],
  );
  const listings = usePaged(["market", filters, q], (page) =>
    api.listings({
      ...bandRange(filters.band),
      q,
      brand: filters.brand ?? undefined,
      condition: (filters.condition ?? undefined) as PhoneCondition | undefined,
      pta: (filters.pta ?? undefined) as PtaStatus | undefined,
      sort: (filters.sort || "new") as ListingSort,
      page,
      pageSize: PAGE_SIZE,
    }),
  );

  const chips: ActiveChip[] = [];
  if (q)
    chips.push({
      key: "q",
      label: `“${q}”`,
      onRemove: () => {
        setQ(undefined);
        router.setParams({ q: "" });
      },
    });
  if (filters.brand)
    chips.push({
      key: "brand",
      label: brandOptions.find((b) => b.slug === filters.brand)?.name ?? filters.brand,
      onRemove: () => setFilters((f) => ({ ...f, brand: null })),
    });
  if (filters.band)
    chips.push({
      key: "band",
      label: bandLabel(t, filters.band),
      onRemove: () => setFilters((f) => ({ ...f, band: null })),
    });
  if (filters.pta)
    chips.push({
      key: "pta",
      label: t(`pta.status.${filters.pta}`),
      onRemove: () => setFilters((f) => ({ ...f, pta: null })),
    });
  if (filters.condition)
    chips.push({
      key: "cond",
      label: t(`condition.${filters.condition}`),
      onRemove: () => setFilters((f) => ({ ...f, condition: null })),
    });
  const active = activeCount(filters) + (q ? 1 : 0);
  const total = listings.data?.pages[0]?.total;

  const header = (
    <View>
      <View style={[styles.top, { paddingTop: insets.top + space.md }]}>
        <Txt variant="display" accessibilityRole="header">
          {t("market.title")}
        </Txt>
        <SearchBarButton />
      </View>
      <SampleDataNote />
      <ListToolbar
        countLabel={total !== undefined ? t("market.results", { count: total }) : undefined}
        activeCount={active}
        onOpenFilters={() => setSheet(true)}
        chips={chips}
      />
    </View>
  );

  return (
    <View style={styles.screen}>
      <ProductGrid
        query={listings}
        keyOf={(l) => l.id}
        render={(l) => <ListingCard listing={l} />}
        header={header}
        filtered={active > 0}
        onClearFilters={() => {
          setFilters(EMPTY_FILTERS);
          setQ(undefined);
          router.setParams({ q: "", brand: "" });
        }}
      />
      {sheet ? (
        <FilterSheet
          visible
          value={filters}
          onClose={() => setSheet(false)}
          onApply={(next) => {
            setFilters(next);
            setSheet(false);
          }}
          sorts={SORTS}
          brands={brandOptions}
          showCondition
          showPta
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },
  top: { paddingHorizontal: space.lg, gap: space.md, paddingBottom: space.md },
});
