import { useQuery } from "@tanstack/react-query";
import { useLocalSearchParams } from "expo-router";
import { StyleSheet, View } from "react-native";
import { Button } from "@/components/button";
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
import { formatPKR } from "@/lib/domain/pricing";
import { batteryTone, ptaCheckLabelKey, requiresCpidBanner } from "@/lib/domain/pta";
import { colors, radius, space } from "@/lib/theme";

const METER: Record<
  string,
  {
    tone: "success" | "neutral" | "warning";
    icon: "trending-down" | "equal" | "trending-up" | "help-circle-outline";
  }
> = {
  great: { tone: "success", icon: "trending-down" },
  fair: { tone: "neutral", icon: "equal" },
  high: { tone: "warning", icon: "trending-up" },
  unknown: { tone: "neutral", icon: "help-circle-outline" },
};

function formatDate(iso: string, locale: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString(locale === "ur" ? "ur-PK" : "en-PK", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function ListingScreen() {
  const { slugId } = useLocalSearchParams<{ slugId: string }>();
  const { t, locale } = useI18n();
  const openWeb = useOpenWeb();
  const query = useQuery({
    queryKey: ["listing", slugId],
    queryFn: () => api.listing(String(slugId)),
  });
  const l = query.data;
  const list = (keys: string[], ns: string) =>
    keys.length === 0 ? t("spec.notSaid") : keys.map((k) => t(`spec.${ns}.${k}`)).join(", ");

  return (
    <DetailShell
      title={l?.brandName ?? ""}
      query={query}
      favourite={
        l
          ? { kind: "listing", id: l.slugId, name: l.title, pricePkr: l.pricePkr, image: l.image }
          : undefined
      }
      footer={
        l ? (
          <>
            {/* v1: no contact reveal in the app. Phone numbers stay on the website behind sign-in. */}
            <Button
              label={t("market.contactOnWeb")}
              icon="open-in-new"
              onPress={() => openWeb(l.webPath)}
              full
            />
            <Txt variant="caption" color="slate" align="center">
              {t("market.contactNote")}
            </Txt>
          </>
        ) : null
      }
    >
      {l ? (
        <>
          {requiresCpidBanner(l.ptaStatus) ? (
            <View style={styles.cpid} accessibilityRole="alert">
              <Icon name="shield-remove" size={22} color="dangerInk" />
              <View style={styles.flex}>
                <Txt variant="bodyBold" color="dangerInk">
                  {t("market.cpidTitle")}
                </Txt>
                <Txt variant="caption" color="dangerInk">
                  {t("market.cpidBody")}
                </Txt>
              </View>
            </View>
          ) : null}
          <Gallery images={l.gallery} title={l.title} />
          <FadeIn style={styles.gap}>
            {l.isDemo ? (
              <StatusBadge tone="info" icon="flask-outline" label={t("market.demo")} />
            ) : null}
            <Txt variant="title" accessibilityRole="header">
              {l.title}
            </Txt>
            <Txt variant="mono" color="slate">
              {l.variantLabel}
            </Txt>
            <PriceTag amount={l.pricePkr} size="lg" />
            <View style={styles.row}>
              <StatusBadge
                tone={METER[l.daamBand]!.tone}
                icon={METER[l.daamBand]!.icon}
                label={`${t("market.meterTitle")}: ${t(`meter.${l.daamBand}`)}`}
              />
              <StatusBadge
                tone="neutral"
                icon={l.isNegotiable ? "handshake-outline" : "tag-outline"}
                label={l.isNegotiable ? t("market.negotiable") : t("market.fixedPrice")}
              />
            </View>
            {l.daamRange ? (
              <Txt variant="caption" color="slate">
                {t("market.typicalRange", {
                  low: formatPKR(l.daamRange.low),
                  high: formatPKR(l.daamRange.high),
                })}
              </Txt>
            ) : null}
          </FadeIn>

          <Card>
            <Txt variant="heading" accessibilityRole="header">
              {t("detail.status")}
            </Txt>
            <PtaBadges status={l.ptaStatus} lock={l.networkLock} />
            {/* Never "PTA verified": Daam's check label only when the API says daam_checked. */}
            <StatusBadge
              tone={l.ptaCheck.label === "daam_checked" ? "success" : "neutral"}
              icon={l.ptaCheck.label === "daam_checked" ? "account-check-outline" : "account-voice"}
              label={
                l.ptaCheck.label === "daam_checked" && l.ptaCheck.checkedAt
                  ? t("pta.check.daamCheckedOn", { date: formatDate(l.ptaCheck.checkedAt, locale) })
                  : t(ptaCheckLabelKey(l.ptaCheck.label))
              }
            />
            {l.ptaRegType ? (
              <KeyValue
                label={t("market.reg")}
                value={t(`spec.regTypeValues.${l.ptaRegType}`)}
                plain
              />
            ) : null}
            <KeyValue label={t("detail.condition")} value={t(`condition.${l.condition}`)} plain />
            {l.batteryHealth !== null ? (
              <View style={styles.kvBadge}>
                <Txt variant="label" color="slate" style={styles.kvLabel}>
                  {t("detail.battery")}
                </Txt>
                <StatusBadge
                  tone={batteryTone(l.batteryHealth)}
                  icon="battery-heart-variant"
                  label={`${l.batteryHealth}%`}
                />
              </View>
            ) : (
              <KeyValue label={t("detail.battery")} value={t("detail.batteryNotStated")} plain />
            )}
            {l.imeiLast4 ? (
              <KeyValue label="IMEI" value={t("market.imeiLast4", { last4: l.imeiLast4 })} />
            ) : null}
          </Card>

          <View style={styles.gap}>
            <Txt variant="heading" accessibilityRole="header">
              {t("market.description")}
            </Txt>
            {/* Seller text is plain text only. */}
            <Txt selectable>{l.description}</Txt>
          </View>

          <Card>
            <Txt variant="heading" accessibilityRole="header">
              {t("market.details")}
            </Txt>
            <KeyValue label={t("spec.storage")} value={`${l.storageGb}GB`} />
            {l.ramGb > 0 ? <KeyValue label={t("spec.ram")} value={`${l.ramGb}GB`} /> : null}
            <KeyValue label={t("spec.color")} value={l.colorName} plain />
            <KeyValue label={t("spec.screen")} value={t(`spec.screenValues.${l.screen}`)} plain />
            <KeyValue label={t("spec.body")} value={t(`spec.bodyValues.${l.body}`)} plain />
            <KeyValue label={t("spec.box")} value={t(`spec.boxValues.${l.boxStatus}`)} plain />
            <KeyValue
              label={t("spec.accessories")}
              value={list(l.accessories, "accessoryValues")}
              plain
            />
            <KeyValue
              label={t("spec.warranty")}
              value={t(`spec.warrantyValues.${l.warranty.type}`)}
              plain
            />
            <KeyValue label={t("spec.repairs")} value={list(l.repairs, "repairValues")} plain />
            <KeyValue
              label={t("spec.issues")}
              value={list(l.functionalIssues, "issueValues")}
              plain
            />
          </Card>

          <View style={styles.row}>
            <StatusBadge
              tone={l.verification ? "success" : "neutral"}
              icon={
                l.verification === "shop"
                  ? "storefront-check-outline"
                  : l.verification === "id"
                    ? "card-account-details-outline"
                    : "account-outline"
              }
              label={
                l.verification === "shop"
                  ? t("market.sellerShop")
                  : l.verification === "id"
                    ? t("market.sellerId")
                    : t("market.sellerIndividual")
              }
            />
            <StatusBadge tone="neutral" icon="map-marker-outline" label={t(`cities.${l.city}`)} />
          </View>
          <Txt variant="caption" color="slate">
            {t("market.posted", { date: formatDate(l.publishedAt, locale) })}
          </Txt>
        </>
      ) : null}
    </DetailShell>
  );
}

const styles = StyleSheet.create({
  gap: { gap: space.sm },
  row: { flexDirection: "row", flexWrap: "wrap", gap: space.sm },
  flex: { flex: 1, gap: 2 },
  cpid: {
    flexDirection: "row",
    gap: space.md,
    padding: space.md,
    borderRadius: radius.card,
    backgroundColor: colors.danger,
    borderWidth: 1.5,
    borderColor: colors.dangerInk,
  },
  kvBadge: { flexDirection: "row", alignItems: "center", gap: space.md, paddingVertical: 8 },
  kvLabel: { width: "38%" },
});
