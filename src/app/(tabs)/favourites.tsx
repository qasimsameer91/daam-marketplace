import { router } from "expo-router";
import { FlatList, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { FadeIn } from "@/components/fade-in";
import { FavouriteButton } from "@/components/favourite-button";
import { PriceTag } from "@/components/price-text";
import { ProductImage } from "@/components/product-image";
import { GridSkeleton } from "@/components/skeleton";
import { EmptyState } from "@/components/states";
import { Txt } from "@/components/txt";
import { useFavourites } from "@/hooks/use-favourites";
import { useI18n } from "@/hooks/use-i18n";
import { favouriteHref } from "@/lib/domain/favourites";
import { colors, radius, space } from "@/lib/theme";
import { PressableLink } from "@/components/pressable-link";

export default function FavouritesScreen() {
  const { t } = useI18n();
  const insets = useSafeAreaInsets();
  const { items, ready } = useFavourites();

  const header = (
    <View style={[styles.top, { paddingTop: insets.top + space.md }]}>
      <Txt variant="display" accessibilityRole="header">
        {t("favourites.title")}
      </Txt>
      {items.length > 0 ? (
        <Txt variant="label" color="slate">
          {t("favourites.count", { count: items.length })}
        </Txt>
      ) : null}
      <Txt variant="caption" color="slate">
        {t("favourites.deviceOnly")}
      </Txt>
    </View>
  );

  return (
    <FlatList
      style={styles.screen}
      data={items}
      keyExtractor={(f) => `${f.kind}:${f.id}`}
      numColumns={2}
      columnWrapperStyle={styles.row}
      contentContainerStyle={styles.content}
      ListHeaderComponent={header}
      ListEmptyComponent={
        !ready ? (
          <GridSkeleton count={2} />
        ) : (
          <EmptyState
            icon="heart-outline"
            title={t("favourites.emptyTitle")}
            body={t("favourites.emptyBody")}
            actionLabel={t("favourites.browse")}
            onAction={() => router.navigate("/store")}
          />
        )
      }
      renderItem={({ item, index }) => (
        <FadeIn index={index % 8} style={styles.cell}>
          <PressableLink
            href={favouriteHref(item) as never}
            accessibilityRole="link"
            accessibilityLabel={item.name}
            style={styles.card}
          >
            <View>
              <ProductImage
                uri={item.image}
                label={item.name}
                height={130}
                cutout={item.image?.endsWith(".cut.webp") ?? false}
              />
              <View style={styles.fav}>
                <FavouriteButton item={item} />
              </View>
            </View>
            <Txt variant="bodyBold" numberOfLines={2}>
              {item.name}
            </Txt>
            <PriceTag amount={item.pricePkr} />
          </PressableLink>
        </FadeIn>
      )}
    />
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },
  top: { paddingHorizontal: space.lg, gap: space.xs, paddingBottom: space.lg },
  content: { paddingBottom: space.xxl },
  row: { paddingHorizontal: space.md, gap: space.sm, marginBottom: space.sm },
  cell: { flex: 1, maxWidth: "50%" },
  card: {
    flex: 1,
    gap: 6,
    padding: space.sm,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.mist,
  },
  fav: { position: "absolute", top: 0, end: 0 },
});
