import { useQuery } from "@tanstack/react-query";
import { router } from "expo-router";
import { FlatList, RefreshControl, ScrollView, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ListingCard, StorePhoneCard } from "@/components/cards";
import { Chip } from "@/components/chip";
import { FadeIn } from "@/components/fade-in";
import { Icon } from "@/components/icon";
import { PressableLink } from "@/components/pressable-link";
import { SampleDataNote } from "@/components/sample-data-note";
import { SearchBarButton } from "@/components/search-bar-button";
import { SectionHeader } from "@/components/section-header";
import { CardSkeleton, Skeleton } from "@/components/skeleton";
import { EmptyState, ErrorState } from "@/components/states";
import { Txt } from "@/components/txt";
import { useI18n } from "@/hooks/use-i18n";
import { api } from "@/lib/api/client";
import { colors, radius, space, TAP } from "@/lib/theme";

const CARD_W = 172;

function Rail<T>({
  query,
  render,
  keyOf,
}: {
  query: { data?: T[]; isPending: boolean; isError: boolean; refetch: () => unknown };
  render: (item: T, i: number) => React.ReactElement;
  keyOf: (item: T) => string;
}) {
  const { t } = useI18n();
  if (query.isPending) {
    return (
      <View style={styles.rail}>
        {[0, 1].map((i) => (
          <View key={i} style={{ width: CARD_W }}>
            <CardSkeleton />
          </View>
        ))}
      </View>
    );
  }
  if (query.isError) return <ErrorState onRetry={() => void query.refetch()} />;
  if (!query.data || query.data.length === 0) return <EmptyState title={t("states.emptyTitle")} />;
  return (
    <FlatList
      horizontal
      data={query.data}
      keyExtractor={keyOf}
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.rail}
      renderItem={({ item, index }) => (
        <FadeIn index={index} style={{ width: CARD_W }}>
          {render(item, index)}
        </FadeIn>
      )}
    />
  );
}

export default function HomeScreen() {
  const { t, locale } = useI18n();
  const insets = useSafeAreaInsets();
  const store = useQuery({
    queryKey: ["home", "store"],
    queryFn: () => api.storePhones({ inStock: true, pageSize: 10 }),
  });
  const market = useQuery({
    queryKey: ["home", "market"],
    queryFn: () => api.listings({ pageSize: 8 }),
  });
  const brands = useQuery({ queryKey: ["brands"], queryFn: () => api.brands() });
  const refreshing = store.isRefetching || market.isRefetching;

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={{ paddingTop: insets.top + space.md, paddingBottom: space.xxl }}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={() => void Promise.all([store.refetch(), market.refetch(), brands.refetch()])}
        />
      }
    >
      <View style={styles.top}>
        <View style={styles.brandRow}>
          <View style={styles.logo} accessibilityLabel={t("app.name")} accessible>
            <Txt variant="display" style={locale === "en" ? styles.logoText : undefined}>
              {t("app.name")}
            </Txt>
          </View>
          <PressableLink
            href="/settings"
            accessibilityRole="button"
            accessibilityLabel={t("settings.title")}
            style={styles.iconBtn}
          >
            <Icon name="cog-outline" size={24} />
          </PressableLink>
        </View>
        <Txt variant="title">{t("app.tagline")}</Txt>
        <SearchBarButton />
      </View>
      <SampleDataNote />

      <View style={styles.section}>
        <SectionHeader title={t("home.storeTitle")} subtitle={t("home.storeSub")} href="/store" />
        <Rail
          query={{ ...store, data: store.data?.items }}
          keyOf={(p) => p.id}
          render={(p) => <StorePhoneCard phone={p} />}
        />
      </View>

      <View style={styles.section}>
        <SectionHeader title={t("home.brandsTitle")} />
        {brands.isPending ? (
          <View style={styles.chipsPad}>
            <Skeleton height={40} />
          </View>
        ) : brands.isError ? (
          <ErrorState onRetry={() => void brands.refetch()} />
        ) : (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.chips}
          >
            {(brands.data?.phones ?? [])
              .filter((b) => b.storeCount > 0)
              .sort((a, b) => b.storeCount - a.storeCount)
              .slice(0, 12)
              .map((b) => (
                <Chip
                  key={b.slug}
                  label={b.name}
                  accessibilityLabel={t("a11y.brandChip", { name: b.name })}
                  onPress={() => router.push({ pathname: "/store", params: { brand: b.slug } })}
                />
              ))}
          </ScrollView>
        )}
      </View>

      <View style={styles.section}>
        <SectionHeader
          title={t("home.marketTitle")}
          subtitle={t("home.marketSub")}
          href="/market"
        />
        <Rail
          query={{ ...market, data: market.data?.items }}
          keyOf={(l) => l.id}
          render={(l) => <ListingCard listing={l} />}
        />
      </View>

      <View style={[styles.section, styles.tiles]}>
        <PressableLink
          href={{ pathname: "/store", params: { section: "laptops" } }}
          style={styles.tile}
          pressedStyle={styles.pressed}
        >
          <Icon name="laptop" size={28} />
          <Txt variant="heading">{t("home.laptopsTitle")}</Txt>
        </PressableLink>
        <PressableLink
          href={{ pathname: "/store", params: { section: "pcParts" } }}
          style={styles.tile}
          pressedStyle={styles.pressed}
        >
          <Icon name="expansion-card" size={28} />
          <Txt variant="heading">{t("home.pcTitle")}</Txt>
        </PressableLink>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },
  top: { paddingHorizontal: space.lg, gap: space.md, marginBottom: space.md },
  brandRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  logo: {
    backgroundColor: colors.lime,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 2,
    alignSelf: "flex-start",
  },
  logoText: { fontSize: 24, lineHeight: 34 },
  iconBtn: { width: TAP, height: TAP, alignItems: "center", justifyContent: "center" },
  section: { marginTop: space.xl },
  rail: { paddingHorizontal: space.lg, gap: space.md, flexDirection: "row" },
  chips: { paddingHorizontal: space.lg, gap: space.sm },
  chipsPad: { paddingHorizontal: space.lg },
  tiles: { flexDirection: "row", gap: space.md, paddingHorizontal: space.lg },
  pressed: { opacity: 0.85 },
  tile: {
    flex: 1,
    minHeight: 96,
    borderRadius: radius.card,
    backgroundColor: colors.pearl,
    padding: space.lg,
    gap: space.sm,
    justifyContent: "center",
  },
});
