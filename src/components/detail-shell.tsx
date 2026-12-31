import { Stack } from "expo-router";
import type { ReactNode } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useI18n } from "@/hooks/use-i18n";
import type { Favourite } from "@/lib/domain/favourites";
import { colors, space } from "@/lib/theme";
import { FavouriteButton } from "./favourite-button";
import { DetailSkeleton } from "./skeleton";
import { EmptyState, ErrorState } from "./states";
import { ApiError } from "@/lib/api/client";
import { SampleDataNote } from "./sample-data-note";

interface Props {
  title: string;
  favourite?: Omit<Favourite, "savedAt">;
  query: { isPending: boolean; isError: boolean; error: unknown; refetch: () => unknown };
  children?: ReactNode;
  /** Sticky bottom action, reachable by thumb. */
  footer?: ReactNode;
}

/** Detail page frame: header (with save), loading / not-found / error states and a bottom CTA. */
export function DetailShell({ title, favourite, query, children, footer }: Props) {
  const insets = useSafeAreaInsets();
  const { t } = useI18n();
  const header = (
    <Stack.Screen
      options={{
        title,
        headerRight: favourite ? () => <FavouriteButton item={favourite} /> : undefined,
      }}
    />
  );
  if (query.isPending)
    return (
      <View style={styles.screen}>
        {header}
        <DetailSkeleton />
      </View>
    );
  if (query.isError) {
    const notFound = query.error instanceof ApiError && query.error.kind === "not_found";
    return (
      <View style={styles.screen}>
        {header}
        {notFound ? (
          <EmptyState
            icon="file-search-outline"
            title={t("detail.notFoundTitle")}
            body={t("detail.notFoundBody")}
          />
        ) : (
          <ErrorState onRetry={() => void query.refetch()} />
        )}
      </View>
    );
  }
  return (
    <View style={styles.screen}>
      {header}
      <ScrollView contentContainerStyle={styles.content}>
        <SampleDataNote inset={false} />
        {children}
      </ScrollView>
      {footer ? (
        <View style={[styles.footer, { paddingBottom: insets.bottom + space.md }]}>{footer}</View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },
  content: { padding: space.lg, gap: space.lg, paddingBottom: space.xxl },
  footer: {
    paddingHorizontal: space.lg,
    paddingTop: space.md,
    borderTopWidth: 1,
    borderTopColor: colors.mist,
    backgroundColor: colors.paper,
    gap: space.xs,
  },
});
