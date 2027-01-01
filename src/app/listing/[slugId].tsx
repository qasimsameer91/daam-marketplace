import { useQuery } from "@tanstack/react-query";
import { router, useLocalSearchParams } from "expo-router";
import { Image } from "@/components/remote-image";
import {
  ArrowDownRight,
  ArrowUpRight,
  BatteryMedium,
  ChevronDown,
  ChevronRight,
  Eye,
  Fingerprint,
  Flag,
  HandCoins,
  MapPin,
  Minus,
  MessageCircle,
  MessagesSquare,
  Phone,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react-native";
import { useState } from "react";
import { FlatList, Pressable, StyleSheet, View, useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { MarketListingCard } from "@/components/market/listing-card";
import { PressScale, ScrollIn, StoreIn } from "@/components/motion/scroll-motion";
import { ScreenScroll } from "@/components/screen-scroll";
import { MarketFooter } from "@/components/shell/market-footer";
import { MarketHeader } from "@/components/shell/market-header";
import { EmptyState, ErrorState } from "@/components/states";
import { T } from "@/components/t";
import { useI18n } from "@/hooks/use-i18n";
import { useOpenWeb } from "@/hooks/use-open-web";
import { api, ApiError } from "@/lib/api/client";
import type { ListingDetail } from "@/lib/api/types";
import { formatPKR } from "@/lib/domain/pricing";
import { ptaCheckLabelKey, requiresCpidBanner } from "@/lib/domain/pta";
import { colors } from "@/lib/theme";
import { cityLabel } from "@/components/market/listing-card";

const PAD = 16;

function ago(iso: string, t: (k: string, v?: Record<string, string | number>) => string): string {
  const ms = Date.now() - new Date(iso).getTime();
  if (!Number.isFinite(ms) || ms < 0) return "";
  const min = Math.round(ms / 60000);
  if (min < 60) return t("w.Listing.minutes", { count: Math.max(1, min) });
  const h = Math.round(min / 60);
  if (h < 48) return t("w.Listing.hours", { count: h });
  return new Date(iso).toLocaleDateString("en-PK", { day: "numeric", month: "short", year: "numeric" });
}

/**
 * Marketplace listing (website /listing/[slugId]): breadcrumb, gallery, price card with the
 * Pakfon price band, PTA & network, IMEI last 4, similar phones, and the sticky contact bar. In
 * v1 the app never reveals contact details: the bar opens the listing on the website.
 */
export default function ListingScreen() {
  const { slugId } = useLocalSearchParams<{ slugId: string }>();
  const { t } = useI18n();
  const openWeb = useOpenWeb();
  const insets = useSafeAreaInsets();
  const query = useQuery({ queryKey: ["listing", slugId], queryFn: () => api.listing(String(slugId)) });
  const l = query.data;
  const notFound = query.error instanceof ApiError && query.error.kind === "not_found";
  const webPath = l?.webPath ?? `/listing/${String(slugId)}`;

  return (
    <ScreenScroll
      header={<MarketHeader />}
      overlay={
        l ? (
          <View style={[styles.contact, { paddingBottom: 12 + insets.bottom }]}>
            <PressScale onPress={() => openWeb(webPath)} accessibilityRole="link" style={[styles.cBtn, styles.offer]}>
              <HandCoins size={18} color={colors.ink} strokeWidth={2} />
              <T s={15} lh={22} w={600}>
                {t("w.Offer.button")}
              </T>
            </PressScale>
            <View style={styles.cRow}>
              <PressScale onPress={() => openWeb(webPath)} accessibilityRole="link" style={[styles.cBtn, styles.flex1, styles.lime]}>
                <MessagesSquare size={18} color={colors.ink} strokeWidth={2} />
                <T s={14} lh={20} w={600}>
                  {t("w.Listing.chat")}
                </T>
              </PressScale>
              <PressScale onPress={() => openWeb(webPath)} accessibilityRole="link" style={[styles.cBtn, styles.flex1, styles.plum]}>
                <MessageCircle size={18} color={colors.paper} strokeWidth={2} />
                <T s={14} lh={20} w={600} c="paper">
                  {t("w.Listing.whatsapp")}
                </T>
              </PressScale>
              <PressScale onPress={() => openWeb(webPath)} accessibilityRole="link" style={[styles.cBtn, styles.flex1]}>
                <Phone size={18} color={colors.ink} strokeWidth={2} />
                <T s={14} lh={20} w={600} numberOfLines={1}>
                  {t("w.Listing.call")}
                </T>
              </PressScale>
            </View>
          </View>
        ) : null
      }
    >
      {l ? (
        <ListingBody l={l} />
      ) : query.isPending ? (
        <View style={styles.main}>
          <View style={[styles.gallery, styles.skel]} />
        </View>
      ) : notFound ? (
        <EmptyState title={t("detail.notFoundTitle")} actionLabel={t("app.openWebsite")} onAction={() => openWeb(webPath)} />
      ) : (
        <ErrorState onRetry={() => void query.refetch()} />
      )}
      <MarketFooter />
      <View style={{ height: 130 + insets.bottom }} />
    </ScreenScroll>
  );
}

function ListingBody({ l }: { l: ListingDetail }) {
  const { t, locale } = useI18n();
  const openWeb = useOpenWeb();
  const { width } = useWindowDimensions();
  const galleryW = width - 2 * PAD;
  const [shot, setShot] = useState(0);
  const approved = l.ptaStatus === "pta_approved";
  const BandIcon = l.daamBand === "great" ? ArrowDownRight : l.daamBand === "high" ? ArrowUpRight : Minus;
  const pics = l.gallery.length ? l.gallery : l.image ? [l.image] : [];
  const similar = useQuery({
    queryKey: ["similar-listings", l.slugId],
    queryFn: () => api.listings({ brand: l.brand, pageSize: 5 }),
  });
  const cardW = (width - 2 * PAD - 12) / 2;
  const lockShort = l.networkLock === "factory_unlocked" ? "FU" : l.networkLock === "jv" ? "JV" : "";

  return (
    <View style={styles.main}>
      <View style={styles.crumbs}>
        {[
          [t("w.DaamHome.mRowAll"), () => router.push("/market/phones")],
          [l.brandName, () => router.push({ pathname: "/market/phones", params: { brand: l.brand } })],
        ].map(([label, go]) => (
          <View key={label as string} style={styles.crumbRow}>
            <Pressable onPress={go as () => void} style={styles.crumb}>
              <T s={14} lh={20} c="slate">
                {label as string}
              </T>
            </Pressable>
            <ChevronRight size={16} color={colors.slate} strokeWidth={2} style={locale === "ur" ? styles.flip : undefined} />
          </View>
        ))}
        <T s={14} lh={20} c="slate">
          {l.title}
        </T>
      </View>

      {l.isDemo ? (
        <View style={styles.notice}>
          <T s={12} lh={17} c="slate">
            {t("app.sampleData")}
          </T>
        </View>
      ) : null}

      <View style={styles.gallery}>
        {pics.length ? (
          <FlatList
            data={pics}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            keyExtractor={(u) => u}
            onMomentumScrollEnd={(e) => setShot(Math.round(e.nativeEvent.contentOffset.x / galleryW))}
            renderItem={({ item }) => <Image source={item} width={960} style={{ width: galleryW, height: galleryW * 1.25 }} contentFit="cover" />}
          />
        ) : (
          <View style={styles.noPhoto}>
            <View style={styles.mark}>
              <T s={22} lh={28} c="grey">
                ⌁
              </T>
            </View>
            <T s={12} lh={16} w={600} c="grey">
              {t("w.DaamHome.sellerPhoto")}
            </T>
          </View>
        )}
        {pics.length > 1 ? (
          <View style={styles.counter}>
            <T s={13} lh={18}>{`${shot + 1}/${pics.length}`}</T>
          </View>
        ) : null}
      </View>

      {requiresCpidBanner(l.ptaStatus) ? (
        <View style={styles.cpid}>
          <ShieldAlert size={18} color={colors.dangerInk} strokeWidth={2} />
          <T s={14} lh={20} w={600} c="dangerInk" style={styles.flex1}>
            {t("w.Listing.cpidTitle")}
          </T>
        </View>
      ) : null}

      <StoreIn style={styles.card}>
        <T s={28} lh={32} w={600} ls={-0.56} h>
          {l.title}
        </T>
        <T s={15} lh={22} w={600} c="slate">
          {l.variantLabel}
        </T>
        <T s={28} lh={36} w={600} ls={-0.56} style={styles.price}>
          {formatPKR(l.pricePkr)}
        </T>
        {l.daamBand !== "unknown" ? (
          <View style={[styles.band, l.daamBand === "great" ? styles.bandGreat : l.daamBand === "fair" ? styles.bandFair : styles.bandHigh]}>
            <BandIcon size={14} color={l.daamBand === "high" ? colors.paper : colors.ink} strokeWidth={2.2} />
            <T s={14} lh={20} w={600} c={l.daamBand === "high" ? "paper" : "ink"}>
              {t(`w.DaamMeter.${l.daamBand}`)}
            </T>
          </View>
        ) : null}
        {l.daamRange ? (
          <T s={12} lh={18} c="slate">
            {t("w.DaamMeter.typical")} {formatPKR(l.daamRange.low)} – {formatPKR(l.daamRange.high)}
          </T>
        ) : null}
        <View style={styles.metaRow}>
          <MapPin size={15} color={colors.slate} strokeWidth={2} />
          <T s={14} lh={21} c="slate">
            {cityLabel(l.city)}
          </T>
          <T s={14} lh={21} c="slate" style={styles.ms6}>
            {t("w.Listing.listed", { time: ago(l.publishedAt, t) })}
          </T>
        </View>
        <View style={styles.facts}>
          {l.batteryHealth !== null ? (
            <View style={styles.fact}>
              <BatteryMedium size={16} color={colors.ink} strokeWidth={2} />
              <T s={14} lh={20} w={500}>{`${l.batteryHealth}%`}</T>
            </View>
          ) : null}
          <View style={styles.fact}>
            <Eye size={16} color={colors.ink} strokeWidth={2} />
            <T s={14} lh={20} w={500}>
              {t(`condition.${l.condition}`)}
            </T>
          </View>
        </View>

        <View style={styles.section}>
          <T s={15} lh={22} w={600} h>
            {t("w.Listing.ptaTitle")}
          </T>
          <View style={[styles.ptaPill, { backgroundColor: approved ? colors.success : colors.danger }]}>
            {approved ? (
              <ShieldCheck size={15} color={colors.successInk} strokeWidth={2} />
            ) : (
              <ShieldAlert size={15} color={colors.dangerInk} strokeWidth={2} />
            )}
            <T s={14} lh={20} w={500} c={approved ? "successInk" : "dangerInk"}>
              {t(`pta.status.${l.ptaStatus}`)}
              {lockShort ? ` · ${lockShort}` : ""}
            </T>
          </View>
          <View style={styles.checkRow}>
            <ShieldCheck size={16} color={colors.ink} strokeWidth={2} />
            <T s={14} lh={20} style={styles.flex1}>
              {t(ptaCheckLabelKey(l.ptaCheck.label))}
            </T>
          </View>
          {l.ptaRegType ? (
            <T s={14} lh={20} c="slate">
              {t("w.Listing.regType")}:{" "}
              <T s={14} lh={20}>
                {l.ptaRegType}
              </T>
            </T>
          ) : null}
          {/* The explainer copy lives on the website (content blocks), not in the app. */}
          <Pressable onPress={() => openWeb("/pta-guide")} style={styles.explain} accessibilityRole="link">
            <T s={15} lh={22} w={500} style={styles.flex1}>
              {t("w.Listing.explain")}
            </T>
            <ChevronDown size={16} color={colors.ink} strokeWidth={2} />
          </Pressable>
        </View>

        {l.imeiLast4 ? (
          <View style={styles.imei}>
            <Fingerprint size={16} color={colors.ink} strokeWidth={2} />
            <View style={styles.flex1}>
              <T s={14} lh={20}>
                {t("w.Listing.imeiOnFile")} ••••{l.imeiLast4}
              </T>
              <T s={14} lh={20} c="slate">
                {t("w.Listing.imeiNote")}
              </T>
            </View>
          </View>
        ) : null}
        <Pressable onPress={() => openWeb(l.webPath)} style={styles.report} accessibilityRole="link">
          <Flag size={15} color={colors.slate} strokeWidth={2} />
          <T s={14} lh={20} w={500} c="slate">
            {t("w.Listing.report")}
          </T>
        </Pressable>
      </StoreIn>

      {l.description ? (
        <View style={styles.desc}>
          <T s={17} lh={24} w={600} h>
            {t("w.Listing.description")}
          </T>
          <T s={15} lh={23} style={styles.mt8}>
            {l.description}
          </T>
          <T s={12} lh={18} c="slate" style={styles.mt8}>
            {t("w.Listing.descriptionNote")}
          </T>
        </View>
      ) : null}

      {(similar.data?.items.filter((x) => x.slugId !== l.slugId).length ?? 0) > 0 ? (
        <View style={styles.similar}>
          <T s={22} lh={30} w={600} ls={-0.44} h>
            {t("w.Listing.similar")}
          </T>
          <View style={styles.grid}>
            {similar
              .data!.items.filter((x) => x.slugId !== l.slugId)
              .slice(0, 4)
              .map((s, i) => (
                <ScrollIn key={s.id} col={i % 4}>
                  <MarketListingCard l={s} width={cardW} soft />
                </ScrollIn>
              ))}
          </View>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  flex1: { flex: 1 },
  flip: { transform: [{ scaleX: -1 }] },
  mt8: { marginTop: 8 },
  ms6: { marginStart: 6 },
  main: { paddingHorizontal: PAD, paddingTop: 24, paddingBottom: 48 },
  crumbs: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 4, marginBottom: 12 },
  crumbRow: { flexDirection: "row", alignItems: "center", gap: 4 },
  crumb: { minHeight: 44, justifyContent: "center" },
  notice: { borderWidth: 1, borderColor: colors.line, borderRadius: 16, paddingHorizontal: 16, paddingVertical: 10, marginBottom: 20 },
  gallery: { width: "100%", aspectRatio: 4 / 5, borderRadius: 22, overflow: "hidden", backgroundColor: colors.mist },
  skel: { backgroundColor: colors.mist },
  noPhoto: { flex: 1, alignItems: "center", justifyContent: "center", gap: 8, backgroundColor: "#FBFBFD" },
  mark: { width: 48, height: 48, borderRadius: 999, backgroundColor: "#F0F0F3", alignItems: "center", justifyContent: "center" },
  counter: { position: "absolute", end: 12, bottom: 12, backgroundColor: colors.paper, borderRadius: 980, paddingHorizontal: 10, paddingVertical: 3 },
  cpid: { marginTop: 16, flexDirection: "row", alignItems: "center", gap: 8, padding: 14, borderRadius: 16, backgroundColor: colors.danger },
  card: { marginTop: 20, backgroundColor: colors.pearl, borderRadius: 22, padding: 20, gap: 6 },
  price: { marginTop: 10 },
  band: { alignSelf: "flex-start", flexDirection: "row", alignItems: "center", gap: 6, paddingHorizontal: 12, paddingVertical: 4, borderRadius: 980 },
  bandGreat: { backgroundColor: colors.lime },
  bandFair: { backgroundColor: colors.mist },
  bandHigh: { backgroundColor: colors.slate },
  metaRow: { marginTop: 8, flexDirection: "row", alignItems: "center", gap: 4, flexWrap: "wrap" },
  facts: { marginTop: 10, flexDirection: "row", gap: 16, paddingHorizontal: 10 },
  fact: { flexDirection: "row", alignItems: "center", gap: 6, minHeight: 44 },
  section: { marginTop: 12, paddingHorizontal: 16, gap: 12 },
  ptaPill: { alignSelf: "flex-start", flexDirection: "row", alignItems: "center", gap: 6, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 980 },
  checkRow: { flexDirection: "row", gap: 8, alignItems: "flex-start" },
  explain: { minHeight: 44, flexDirection: "row", alignItems: "center", paddingHorizontal: 12 },
  imei: { marginTop: 16, flexDirection: "row", gap: 8 },
  report: { marginTop: 14, minHeight: 44, flexDirection: "row", alignItems: "center", gap: 8, paddingHorizontal: 14 },
  desc: { marginTop: 28 },
  similar: { marginTop: 40 },
  grid: { marginTop: 16, flexDirection: "row", flexWrap: "wrap", gap: 12 },
  contact: {
    position: "absolute",
    start: 0,
    end: 0,
    bottom: 0,
    paddingHorizontal: 13,
    paddingTop: 12,
    gap: 10,
    backgroundColor: colors.paper,
    borderTopWidth: 1,
    borderTopColor: colors.line,
  },
  cRow: { flexDirection: "row", gap: 10 },
  cBtn: { minHeight: 42, borderRadius: 980, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, paddingHorizontal: 12 },
  offer: { backgroundColor: colors.pearl },
  lime: { backgroundColor: colors.lime },
  plum: { backgroundColor: colors.plum },
});
