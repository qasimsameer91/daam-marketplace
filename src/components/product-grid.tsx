import type { UseInfiniteQueryResult, InfiniteData } from "@tanstack/react-query";
import type { ReactElement } from "react";
import { ActivityIndicator, FlatList, RefreshControl, StyleSheet } from "react-native";
import { useI18n } from "@/hooks/use-i18n";
import type { Page } from "@/lib/api/types";
import { colors, space } from "@/lib/theme";
import { FadeIn } from "./fade-in";
import { GridSkeleton } from "./skeleton";
import { EmptyState, ErrorState } from "./states";

interface Props<T> {
  query: UseInfiniteQueryResult<InfiniteData<Page<T>>, Error>;
  keyOf: (item: T) => string;
  render: (item: T) => ReactElement;
  header?: ReactElement;
  filtered?: boolean;
  onClearFilters?: () => void;
}

/** Two-column paged grid with skeleton, empty, error, pull-to-refresh and infinite scroll. */
export function ProductGrid<T>({
  query,
  keyOf,
  render,
  header,
  filtered,
  onClearFilters,
}: Props<T>) {
  const { t } = useI18n();
  const items = query.data?.pages.flatMap((p) => p.items) ?? [];
  let empty: ReactElement | null = null;
  if (query.isPending) empty = <GridSkeleton />;
  else if (query.isError) empty = <ErrorState onRetry={() => void query.refetch()} />;
  else if (items.length === 0)
    empty = (
      <EmptyState
        title={t("states.emptyTitle")}
        body={filtered ? t("states.emptyFiltered") : undefined}
        actionLabel={filtered ? t("states.clearFilters") : undefined}
        onAction={onClearFilters}
      />
    );
  return (
    <FlatList
      data={items}
      keyExtractor={keyOf}
      numColumns={2}
      style={styles.list}
      columnWrapperStyle={styles.row}
      contentContainerStyle={styles.content}
      ListHeaderComponent={header}
      ListEmptyComponent={empty ?? undefined}
      renderItem={({ item, index }) => (
        <FadeIn index={index % 8} style={styles.cell}>
          {render(item)}
        </FadeIn>
      )}
      onEndReachedThreshold={0.6}
      onEndReached={() => {
        if (query.hasNextPage && !query.isFetchingNextPage) void query.fetchNextPage();
      }}
      ListFooterComponent={
        query.isFetchingNextPage ? (
          <ActivityIndicator
            style={styles.footer}
            color={colors.ink}
            accessibilityLabel={t("app.loading")}
          />
        ) : undefined
      }
      refreshControl={
        <RefreshControl
          refreshing={query.isRefetching && !query.isFetchingNextPage}
          onRefresh={() => void query.refetch()}
        />
      }
      initialNumToRender={8}
      windowSize={7}
    />
  );
}

const styles = StyleSheet.create({
  list: { flex: 1, backgroundColor: colors.paper },
  content: { paddingBottom: space.xxl },
  row: { paddingHorizontal: space.md, gap: space.sm, marginBottom: space.sm },
  cell: { flex: 1, maxWidth: "50%" },
  footer: { padding: space.lg },
});
