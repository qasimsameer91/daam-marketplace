import { useQuery } from "@tanstack/react-query";
import { router } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, TextInput, View } from "react-native";
import { Chip } from "@/components/chip";
import { Icon } from "@/components/icon";
import { PriceText } from "@/components/price-text";
import { ProductImage } from "@/components/product-image";
import { Skeleton } from "@/components/skeleton";
import { EmptyState, ErrorState } from "@/components/states";
import { Txt } from "@/components/txt";
import { useDebounced } from "@/hooks/use-debounced";
import { useI18n } from "@/hooks/use-i18n";
import { api } from "@/lib/api/client";
import { colors, fonts, radius, space, TAP } from "@/lib/theme";
import { PressableLink } from "@/components/pressable-link";

export default function SearchScreen() {
  const { t, rtl } = useI18n();
  const [text, setText] = useState("");
  const q = useDebounced(text.trim(), 250);
  const enabled = q.length >= 2;
  const res = useQuery({
    queryKey: ["suggest", q],
    queryFn: () => api.suggest(q),
    enabled,
    staleTime: 60_000,
  });

  const goStore = () => q && router.push({ pathname: "/store", params: { q, section: "phones" } });
  const goMarket = () => q && router.push({ pathname: "/market", params: { q } });
  const data = res.data;
  const nothing = data && data.store.length + data.listings.length + data.brands.length === 0;

  return (
    <View style={styles.screen}>
      <View style={styles.bar}>
        <Icon name="magnify" size={22} color="slate" />
        <TextInput
          value={text}
          onChangeText={setText}
          placeholder={t("search.placeholder")}
          placeholderTextColor={colors.slate}
          autoFocus
          returnKeyType="search"
          onSubmitEditing={goStore}
          accessibilityLabel={t("search.title")}
          style={[styles.input, { textAlign: rtl ? "right" : "left" }]}
          maxLength={80}
        />
        {text ? (
          <Pressable
            onPress={() => setText("")}
            accessibilityRole="button"
            accessibilityLabel={t("search.clear")}
            style={styles.clear}
          >
            <Icon name="close-circle" size={20} color="slate" />
          </Pressable>
        ) : null}
      </View>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        {!enabled ? (
          <Txt color="slate" align="center">
            {t("search.hint")}
          </Txt>
        ) : res.isPending ? (
          <View style={styles.gap}>
            {[0, 1, 2].map((i) => (
              <Skeleton key={i} height={64} round={radius.card} />
            ))}
          </View>
        ) : res.isError ? (
          <ErrorState onRetry={() => void res.refetch()} />
        ) : nothing ? (
          <EmptyState
            title={t("search.noResults", { query: q })}
            body={t("search.noResultsHint")}
          />
        ) : data ? (
          <View style={styles.gap}>
            {data.brands.length > 0 ? (
              <View style={styles.gap}>
                <Txt variant="heading" accessibilityRole="header">
                  {t("search.brands")}
                </Txt>
                <View style={styles.chips}>
                  {data.brands.map((b) => (
                    <Chip
                      key={b.slug}
                      label={b.name}
                      onPress={() => router.push({ pathname: "/store", params: { brand: b.slug } })}
                    />
                  ))}
                </View>
              </View>
            ) : null}
            {data.store.length > 0 ? (
              <View style={styles.gap}>
                <Txt variant="heading" accessibilityRole="header">
                  {t("search.store")}
                </Txt>
                {data.store.map((s) => (
                  <PressableLink
                    key={s.slugId}
                    href={`/phone/${s.slugId}`}
                    accessibilityRole="link"
                    style={styles.result}
                  >
                    <View style={styles.thumb}>
                      <ProductImage uri={s.image} label={s.name} height={56} cutout />
                    </View>
                    <View style={styles.flex}>
                      <Txt variant="bodyBold" numberOfLines={1}>
                        {s.name}
                      </Txt>
                      <PriceText amount={s.pricePkr} />
                    </View>
                    <Icon name={rtl ? "chevron-left" : "chevron-right"} color="slate" />
                  </PressableLink>
                ))}
                <Pressable onPress={goStore} accessibilityRole="link" style={styles.more}>
                  <Txt variant="label">{t("search.seeStore")}</Txt>
                </Pressable>
              </View>
            ) : null}
            {data.listings.length > 0 ? (
              <View style={styles.gap}>
                <Txt variant="heading" accessibilityRole="header">
                  {t("search.listings")}
                </Txt>
                {data.listings.map((l) => (
                  <PressableLink
                    key={l.slugId}
                    href={`/listing/${l.slugId}`}
                    accessibilityRole="link"
                    style={styles.result}
                  >
                    <View style={styles.flex}>
                      <Txt variant="bodyBold" numberOfLines={1}>
                        {l.title}
                      </Txt>
                      <Txt variant="caption" color="slate" style={{ fontFamily: fonts.mono }}>
                        {l.variantLabel}
                      </Txt>
                      <PriceText amount={l.pricePkr} />
                    </View>
                    <Icon name={rtl ? "chevron-left" : "chevron-right"} color="slate" />
                  </PressableLink>
                ))}
                <Pressable onPress={goMarket} accessibilityRole="link" style={styles.more}>
                  <Txt variant="label">{t("search.seeMarket")}</Txt>
                </Pressable>
              </View>
            ) : null}
          </View>
        ) : null}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },
  bar: {
    flexDirection: "row",
    alignItems: "center",
    gap: space.sm,
    margin: space.lg,
    paddingHorizontal: space.md,
    minHeight: TAP + 4,
    borderRadius: radius.input,
    borderWidth: 1.5,
    borderColor: colors.ink,
  },
  input: { flex: 1, minHeight: TAP, fontFamily: fonts.sans, fontSize: 16, color: colors.ink },
  clear: { width: TAP, height: TAP, alignItems: "center", justifyContent: "center" },
  content: { paddingHorizontal: space.lg, paddingBottom: space.xxl },
  gap: { gap: space.sm },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: space.sm },
  result: {
    minHeight: TAP + 20,
    flexDirection: "row",
    alignItems: "center",
    gap: space.md,
    padding: space.sm,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.mist,
  },
  thumb: { width: 56 },
  flex: { flex: 1, gap: 2 },
  more: { minHeight: TAP, justifyContent: "center", alignSelf: "flex-start" },
});
