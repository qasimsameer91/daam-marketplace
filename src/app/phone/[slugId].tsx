import { useQuery } from "@tanstack/react-query";
import { useLocalSearchParams } from "expo-router";
import { StyleSheet, View } from "react-native";
import { Button } from "@/components/button";
import { Chip } from "@/components/chip";
import { DetailShell } from "@/components/detail-shell";
import { FadeIn } from "@/components/fade-in";
import { Gallery } from "@/components/gallery";
import { Icon } from "@/components/icon";
import { Card, KeyValue } from "@/components/key-value";
import { PriceTag } from "@/components/price-text";
import { PtaBadges } from "@/components/pta-badges";
import { StatusBadge } from "@/components/status-badge";
import { Txt } from "@/components/txt";
import { useI18n } from "@/hooks/use-i18n";
import { useOpenWeb } from "@/hooks/use-open-web";
import { api } from "@/lib/api/client";
import { space } from "@/lib/theme";

function sizeLabel(gb: number): string {
  return gb >= 1024 ? `${gb / 1024}TB` : `${gb}GB`;
}

export default function StorePhoneScreen() {
  const { slugId } = useLocalSearchParams<{ slugId: string }>();
  const { t } = useI18n();
  const openWeb = useOpenWeb();
  const query = useQuery({
    queryKey: ["phone", slugId],
    queryFn: () => api.storePhone(String(slugId)),
  });
  const p = query.data;

  return (
    <DetailShell
      title={p?.brandName ?? ""}
      query={query}
      favourite={
        p
          ? { kind: "phone", id: p.slugId, name: p.name, pricePkr: p.pricePkr, image: p.image }
          : undefined
      }
      footer={
        p ? (
          <>
            <Button
              label={t("store.buyOnWeb")}
              icon="open-in-new"
              onPress={() => openWeb(p.webPath)}
              full
              disabled={!p.available}
            />
            <Txt variant="caption" color="slate" align="center">
              {t("store.buyNote")}
            </Txt>
          </>
        ) : null
      }
    >
      {p ? (
        <>
          <Gallery images={p.gallery} title={p.name} />
          <FadeIn style={styles.gap}>
            <StatusBadge
              tone="success"
              icon="package-variant-closed-check"
              label={t("store.boxPackedNew")}
            />
            <Txt variant="title" accessibilityRole="header">
              {p.name}
            </Txt>
            <PriceTag amount={p.pricePkr} size="lg" />
            {p.comingSoon ? (
              <StatusBadge tone="info" icon="clock-outline" label={t("store.comingSoon")} />
            ) : null}
            {!p.available && !p.comingSoon ? (
              <StatusBadge
                tone="neutral"
                icon="close-circle-outline"
                label={t("store.unavailable")}
              />
            ) : null}
          </FadeIn>

          <Card>
            <Txt variant="heading" accessibilityRole="header">
              {t("detail.status")}
            </Txt>
            <PtaBadges status={p.ptaStatus} lock={p.networkLock} />
            <KeyValue label={t("detail.ptaStatus")} value={t(`pta.status.${p.ptaStatus}`)} plain />
            <KeyValue label={t("detail.network")} value={t(`pta.lock.${p.networkLock}`)} plain />
            <KeyValue label={t("detail.condition")} value={t(`condition.${p.condition}`)} plain />
            <KeyValue label={t("detail.battery")} value={t("detail.batteryNA")} plain />
          </Card>

          <View style={styles.highlights}>
            {(["hlSealed", "hlPta", "hlSoldByDaam"] as const).map((k, i) => (
              <View key={k} style={styles.hl}>
                <Icon
                  name={
                    (
                      [
                        "package-variant-closed",
                        "shield-check",
                        "storefront-check-outline",
                      ] as const
                    )[i]!
                  }
                  size={20}
                />
                <Txt style={styles.flex}>{t(`store.${k}`)}</Txt>
              </View>
            ))}
          </View>

          {p.colors.length > 0 ? (
            <View style={styles.gap}>
              <Txt variant="heading" accessibilityRole="header">
                {t("store.colors")}
              </Txt>
              <View style={styles.chips}>
                {p.colors.map((c) => (
                  <Chip key={c.name} label={c.name} />
                ))}
              </View>
            </View>
          ) : null}
          {p.variants.length > 0 ? (
            <View style={styles.gap}>
              <Txt variant="heading" accessibilityRole="header">
                {t("store.variants")}
              </Txt>
              <View style={styles.chips}>
                {p.variants.map((v) => {
                  const label = v.ram
                    ? `${v.ram}GB / ${sizeLabel(v.storage)}`
                    : sizeLabel(v.storage);
                  return <Chip key={label} label={label} />;
                })}
              </View>
            </View>
          ) : null}

          <View style={styles.gap}>
            <Txt variant="heading" accessibilityRole="header">
              {t("store.specsTitle")}
            </Txt>
            {p.specGroups.length === 0 ? <Txt color="slate">{t("store.noSpecs")}</Txt> : null}
            {p.specGroups.map((g) => (
              <Card key={g.group}>
                <Txt variant="bodyBold">{t(`specGroups.${g.group}`)}</Txt>
                {g.rows.map((r) => (
                  <KeyValue key={r.key} label={t(`specLabels.${r.key}`)} value={r.value} />
                ))}
              </Card>
            ))}
          </View>
        </>
      ) : null}
    </DetailShell>
  );
}

const styles = StyleSheet.create({
  gap: { gap: space.sm },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: space.sm },
  highlights: { gap: space.sm },
  hl: { flexDirection: "row", alignItems: "center", gap: space.md },
  flex: { flex: 1 },
});
