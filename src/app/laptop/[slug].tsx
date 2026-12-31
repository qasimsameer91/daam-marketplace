import { useQuery } from "@tanstack/react-query";
import { useLocalSearchParams } from "expo-router";
import { StyleSheet, View } from "react-native";
import { Button } from "@/components/button";
import { Chip } from "@/components/chip";
import { DetailShell } from "@/components/detail-shell";
import { FadeIn } from "@/components/fade-in";
import { Gallery } from "@/components/gallery";
import { Card, KeyValue } from "@/components/key-value";
import { PriceTag } from "@/components/price-text";
import { StatusBadge } from "@/components/status-badge";
import { Txt } from "@/components/txt";
import { useI18n } from "@/hooks/use-i18n";
import { useOpenWeb } from "@/hooks/use-open-web";
import { api } from "@/lib/api/client";
import { hasKey } from "@/lib/i18n/translate";
import { space } from "@/lib/theme";

/** Spec keys without a translation are shown as words ("boost_clock" → "Boost clock"). */
function humanize(key: string): string {
  const s = key.replace(/_/g, " ");
  return s.charAt(0).toUpperCase() + s.slice(1);
}

export default function LaptopScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const { t, locale } = useI18n();
  const openWeb = useOpenWeb();
  const query = useQuery({ queryKey: ["laptop", slug], queryFn: () => api.laptop(String(slug)) });
  const item = query.data;
  const label = (key: string) =>
    hasKey(locale, `laptopSpec.${key}`) || hasKey("en", `laptopSpec.${key}`)
      ? t(`laptopSpec.${key}`)
      : humanize(key);

  return (
    <DetailShell
      title={item?.name ?? ""}
      query={query}
      favourite={
        item
          ? {
              kind: "laptop",
              id: item.slug,
              name: item.name,
              pricePkr: item.pricePkr,
              image: item.image,
            }
          : undefined
      }
      footer={
        item ? (
          <>
            <Button
              label={t("store.buyOnWeb")}
              icon="open-in-new"
              onPress={() => openWeb(item.webPath)}
              full
              disabled={!item.available}
            />
            <Txt variant="caption" color="slate" align="center">
              {t("store.buyNote")}
            </Txt>
          </>
        ) : null
      }
    >
      {item ? (
        <>
          <Gallery images={item.gallery} title={item.name} />
          <FadeIn style={styles.gap}>
            <StatusBadge
              tone="success"
              icon="package-variant-closed-check"
              label={t("store.boxPackedNew")}
            />
            <Txt variant="title" accessibilityRole="header">
              {item.name}
            </Txt>
            <PriceTag amount={item.pricePkr} size="lg" />
            {!item.available ? (
              <StatusBadge
                tone="neutral"
                icon="close-circle-outline"
                label={t("store.unavailable")}
              />
            ) : null}
          </FadeIn>
          {item.colours.length > 0 ? (
            <View style={styles.gap}>
              <Txt variant="heading" accessibilityRole="header">
                {t("store.colors")}
              </Txt>
              <View style={styles.chips}>
                {item.colours.map((c) => (
                  <Chip key={c} label={c} />
                ))}
              </View>
            </View>
          ) : null}
          <Card>
            <Txt variant="heading" accessibilityRole="header">
              {t("store.specsTitle")}
            </Txt>
            {item.specs.length === 0 ? <Txt color="slate">{t("store.noSpecs")}</Txt> : null}
            {item.specs.map((s) => (
              <KeyValue key={s.key} label={label(s.key)} value={s.value} />
            ))}
          </Card>
        </>
      ) : null}
    </DetailShell>
  );
}

const styles = StyleSheet.create({
  gap: { gap: space.sm },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: space.sm },
});
