import { useQuery } from "@tanstack/react-query";
import { router, useLocalSearchParams } from "expo-router";
import { useMemo, useState } from "react";
import { Pressable, ScrollView, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { SectionItemCard, StorePhoneCard } from "@/components/cards";
import { Chip } from "@/components/chip";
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
import {
  PART_CATEGORIES,
  type PartCategory,
  type SectionSort,
  type StoreSort,
} from "@/lib/api/types";
import { bandRange } from "@/lib/domain/price-bands";
import { colors, radius, space, TAP } from "@/lib/theme";

const SECTIONS = ["phones", "laptops", "pcParts"] as const;
type Section = (typeof SECTIONS)[number];
const PHONE_SORTS = ["default", "low", "high", "new"] as const;
const SECTION_SORTS = ["default", "low", "high"] as const;

function str(v: string | string[] | undefined): string | undefined {
  return Array.isArray(v) ? v[0] : v;
}

export default function StoreScreen() {
  const { t } = useI18n();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ section?: string; brand?: string; q?: string }>();
  const [section, setSection] = useState<Section>("phones");
  const [filters, setFilters] = useState<FilterState>(EMPTY_FILTERS);
  const [q, setQ] = useState<string | undefined>(undefined);
  const [category, setCategory] = useState<PartCategory | null>(null);
  const [sheet, setSheet] = useState(false);

  // Deep links from Home / Search: ?section=laptops, ?brand=samsung, ?q=iphone. Applied when the
  // params change (React's "adjust state on prop change" pattern, no effect needed).
  const paramKey = `${str(params.section) ?? ""}|${str(params.brand) ?? ""}|${str(params.q) ?? ""}`;
  const [seenParams, setSeenParams] = useState<string | null>(null);
  if (seenParams !== paramKey) {
    setSeenParams(paramKey);
    const s = str(params.section);
    if (s && (SECTIONS as readonly string[]).includes(s)) setSection(s as Section);
    const b = str(params.brand);
    if (b) setFilters((f) => ({ ...f, brand: b }));
    setQ(str(params.q) || undefined);
  }

  const brands = useQuery({ queryKey: ["brands"], queryFn: () => api.brands() });
  const range = bandRange(filters.band);

  const phones = usePaged(
    ["store", "phones", filters, q],
    (page) =>
      api.storePhones({
        ...range,
        brand: filters.brand ?? undefined,
        inStock: filters.inStock,
        sort: (filters.sort || "default") as StoreSort,
        q,
        page,
        pageSize: PAGE_SIZE,
      }),
    section === "phones",
  );
  const laptops = usePaged(
    ["store", "laptops", filters, q],
    (page) =>
      api.laptops({
        ...range,
        brand: filters.brand ?? undefined,
        sort: (filters.sort || "default") as SectionSort,
        q,
        page,
        pageSize: PAGE_SIZE,
      }),
    section === "laptops",
  );
  const parts = usePaged(
    ["store", "parts", filters, q, category],
    (page) =>
      api.pcParts({
        ...range,
        category: category ?? undefined,
        sort: (filters.sort || "default") as SectionSort,
        q,
        page,
        pageSize: PAGE_SIZE,
      }),
    section === "pcParts",
  );

  const brandOptions = useMemo(() => {
    if (section === "phones")
      return (brands.data?.phones ?? [])
        .filter((b) => b.storeCount > 0)
        .map((b) => ({ slug: b.slug, name: b.name }));
    if (section === "laptops")
      return (brands.data?.laptops ?? []).map((b) => ({ slug: b.slug, name: b.name }));
    return [];
  }, [brands.data, section]);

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
  if (filters.inStock)
    chips.push({
      key: "stock",
      label: t("store.inStockOnly"),
      onRemove: () => setFilters((f) => ({ ...f, inStock: false })),
    });

  const clearAll = () => {
    setFilters(EMPTY_FILTERS);
    setQ(undefined);
    setCategory(null);
    router.setParams({ q: "", brand: "" });
  };
  const switchSection = (s: Section) => {
    setSection(s);
    setFilters(EMPTY_FILTERS);
  };
  const active = activeCount(filters) + (q ? 1 : 0);
  const current = section === "phones" ? phones : section === "laptops" ? laptops : parts;
  const total = current.data?.pages[0]?.total;

  const header = (
    <View>
      <View style={[styles.top, { paddingTop: insets.top + space.md }]}>
        <Txt variant="display" accessibilityRole="header">
          {t("store.title")}
        </Txt>
        <SearchBarButton />
        <View style={styles.segments} accessibilityRole="tablist">
          {SECTIONS.map((s) => (
            <Pressable
              key={s}
              onPress={() => switchSection(s)}
              accessibilityRole="tab"
              accessibilityState={{ selected: section === s }}
              style={[styles.segment, section === s && styles.segmentOn]}
            >
              <Txt variant="label">{t(`store.sections.${s}`)}</Txt>
            </Pressable>
          ))}
        </View>
      </View>
      <SampleDataNote />
      {section === "pcParts" ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.cats}
        >
          <Chip
            label={t("store.allCategories")}
            selected={category === null}
            onPress={() => setCategory(null)}
          />
          {PART_CATEGORIES.map((c) => (
            <Chip
              key={c}
              label={t(`store.categories.${c}`)}
              selected={category === c}
              onPress={() => setCategory(category === c ? null : c)}
            />
          ))}
        </ScrollView>
      ) : null}
      <ListToolbar
        countLabel={total !== undefined ? t("store.results", { count: total }) : undefined}
        activeCount={active}
        onOpenFilters={() => setSheet(true)}
        chips={chips}
      />
    </View>
  );

  return (
    <View style={styles.screen}>
      {section === "phones" ? (
        <ProductGrid
          query={phones}
          keyOf={(p) => p.id}
          render={(p) => <StorePhoneCard phone={p} />}
          header={header}
          filtered={active > 0}
          onClearFilters={clearAll}
        />
      ) : section === "laptops" ? (
        <ProductGrid
          query={laptops}
          keyOf={(l) => l.slug}
          render={(l) => <SectionItemCard item={l} kind="laptop" />}
          header={header}
          filtered={active > 0}
          onClearFilters={clearAll}
        />
      ) : (
        <ProductGrid
          query={parts}
          keyOf={(p) => p.slug}
          render={(p) => <SectionItemCard item={p} kind="part" />}
          header={header}
          filtered={active > 0 || category !== null}
          onClearFilters={clearAll}
        />
      )}
      {sheet ? (
        <FilterSheet
          visible
          value={filters}
          onClose={() => setSheet(false)}
          onApply={(next) => {
            setFilters(next);
            setSheet(false);
          }}
          sorts={section === "phones" ? PHONE_SORTS : SECTION_SORTS}
          brands={brandOptions}
          showInStock={section === "phones"}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },
  top: { paddingHorizontal: space.lg, gap: space.md, paddingBottom: space.md },
  segments: {
    flexDirection: "row",
    backgroundColor: colors.pearl,
    borderRadius: radius.button,
    padding: 4,
    gap: 4,
  },
  segment: {
    flex: 1,
    minHeight: TAP - 4,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radius.button - 3,
  },
  segmentOn: { backgroundColor: colors.lime },
  cats: { paddingHorizontal: space.lg, gap: space.sm, paddingBottom: space.md },
});
