import { useCallback, useEffect, useState } from "react";
import { FlatList, RefreshControl, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Button } from "@/components/button";
import { PressableLink } from "@/components/pressable-link";
import { EmptyState, ErrorState } from "@/components/states";
import { StatusBadge } from "@/components/status-badge";
import { Skeleton } from "@/components/skeleton";
import { Txt } from "@/components/txt";
import { useSession } from "@/hooks/use-auth";
import { useI18n } from "@/hooks/use-i18n";
import { useOpenWeb } from "@/hooks/use-open-web";
import { formatPKR } from "@/lib/domain/pricing";
import {
  fetchMyListings,
  markListingSold,
  type ListingStatus,
  type MyListing,
} from "@/lib/my-listings";
import { colors, radius, space, type Tone } from "@/lib/theme";

const TONE: Record<ListingStatus, Tone> = {
  draft: "neutral",
  pending_review: "warning",
  on_hold: "warning",
  active: "success",
  sold: "info",
  expired: "neutral",
  rejected: "danger",
  removed: "neutral",
};

export default function MyListingsScreen() {
  const { t } = useI18n();
  const insets = useSafeAreaInsets();
  const openWeb = useOpenWeb();
  const { session, loading: sessionLoading } = useSession();
  const userId = session?.user.id ?? null;
  const [items, setItems] = useState<MyListing[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [rowError, setRowError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!userId) return;
    const rows = await fetchMyListings(userId);
    setFailed(rows === null);
    setItems(rows ?? []);
  }, [userId]);

  useEffect(() => {
    if (!userId) return;
    let alive = true;
    void fetchMyListings(userId).then((rows) => {
      if (!alive) return;
      setFailed(rows === null);
      setItems(rows ?? []);
    });
    return () => {
      alive = false;
    };
  }, [userId]);

  const sold = async (l: MyListing) => {
    setBusyId(l.id);
    setRowError(null);
    const ok = await markListingSold(l.id);
    setBusyId(null);
    if (ok)
      setItems((prev) => prev?.map((x) => (x.id === l.id ? { ...x, status: "sold" } : x)) ?? prev);
    else setRowError(l.id);
  };

  const header = (
    <View style={[styles.top, { paddingTop: insets.top + space.md }]}>
      <Txt variant="display" accessibilityRole="header">
        {t("myListings.title")}
      </Txt>
    </View>
  );

  if (!sessionLoading && !userId) {
    return (
      <View style={[styles.screen, styles.content]}>
        {header}
        <EmptyState icon="account-outline" title={t("myListings.signIn")} />
      </View>
    );
  }

  return (
    <FlatList
      style={styles.screen}
      contentContainerStyle={styles.content}
      data={items ?? []}
      keyExtractor={(l) => l.id}
      ListHeaderComponent={header}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={() => {
            setRefreshing(true);
            void load().finally(() => setRefreshing(false));
          }}
        />
      }
      ListEmptyComponent={
        items === null ? (
          <Skeleton height={120} round={radius.card} />
        ) : failed ? (
          <ErrorState title={t("myListings.loadFailed")} onRetry={() => void load()} />
        ) : (
          <EmptyState
            icon="cellphone"
            title={t("myListings.empty")}
            actionLabel={t("myListings.sell")}
            onAction={() => openWeb("/sell")}
          />
        )
      }
      renderItem={({ item }) => (
        <View style={styles.card}>
          <PressableLink
            href={`/listing/${item.slugId}` as never}
            accessibilityRole="link"
            accessibilityLabel={item.title}
            style={styles.gap}
          >
            <Txt variant="bodyBold" numberOfLines={2}>
              {item.title}
            </Txt>
            <Txt>{formatPKR(item.pricePkr)}</Txt>
          </PressableLink>
          <StatusBadge
            tone={TONE[item.status]}
            icon="information-outline"
            label={t(`myListings.status.${item.status}`)}
            compact
          />
          {item.status === "active" ? (
            <Button
              label={t("myListings.markSold")}
              kind="secondary"
              loading={busyId === item.id}
              onPress={() => void sold(item)}
            />
          ) : null}
          {rowError === item.id ? (
            <StatusBadge tone="danger" icon="alert-circle-outline" label={t("myListings.failed")} />
          ) : null}
        </View>
      )}
    />
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },
  content: { paddingHorizontal: space.lg, paddingBottom: space.xxl, gap: space.md },
  top: { gap: space.sm, paddingBottom: space.md },
  gap: { gap: space.xs },
  card: {
    gap: space.sm,
    padding: space.md,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.mist,
    backgroundColor: colors.paper,
  },
});
