import { useQuery } from "@tanstack/react-query";
import { router } from "expo-router";
import { Image } from "@/components/remote-image";
import {
  BadgeCheck,
  ChevronRight,
  Cpu,
  Grid2x2,
  Laptop,
  PackageCheck,
  Search,
  ShieldCheck,
  Stethoscope,
  Tag,
  Tags,
} from "lucide-react-native";
import { useEffect, useRef, useState } from "react";
import { Dimensions, FlatList, StyleSheet, TextInput, View, useWindowDimensions } from "react-native";
import Svg, { Defs, LinearGradient, RadialGradient, Rect, Stop } from "react-native-svg";
import { MarketListingCard } from "@/components/market/listing-card";
import { PressScale, StoreIn } from "@/components/motion/scroll-motion";
import { ScreenScroll } from "@/components/screen-scroll";
import { MarketFooter } from "@/components/shell/market-footer";
import { MarketHeader } from "@/components/shell/market-header";
import { ApHead, ApLink, BrandBand, H2, HeadIcon } from "@/components/store/home-sections";
import { T } from "@/components/t";
import { useI18n } from "@/hooks/use-i18n";
import { useOpenWeb } from "@/hooks/use-open-web";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { api } from "@/lib/api/client";
import { config } from "@/lib/config";
import { RENDER_BASE } from "@/lib/store-config";
import { colors, fonts, WRAP } from "@/lib/theme";

const CAMPAIGNS = ["hero-soch.png", "hero-purana.png", "hero-naya.png"].map((f) => `${config.apiUrl}/campaigns/${f}`);

/**
 * Pakfon Marketplace home (website /): title and doors, the scene with search, fresh listings,
 * the dark Phone Doctor scene, two scene tiles, Pakfon's campaigns, brands and a closing call.
 * Contact and selling stay on the website in v1.
 */
export default function MarketHome() {
  const { t } = useI18n();
  const openWeb = useOpenWeb();
  const { width } = useWindowDimensions();
  // 112svh: the screen's height (not the window's, which grows in tall screenshots).
  const height = Dimensions.get("screen").height;
  const [q, setQ] = useState("");
  const fresh = useQuery({ queryKey: ["market", "fresh"], queryFn: () => api.listings({ pageSize: 8 }) });
  const cardW = (width - 2 * WRAP - 12) / 2;
  const find = () => router.push({ pathname: "/market/phones", params: q.trim() ? { q: q.trim() } : {} });
  const doors = [
    { key: "all", label: t("w.DaamHome.mRowAll"), Icon: Grid2x2, go: () => router.push("/market/phones") },
    { key: "laptops", label: t("w.Sections.laptops"), Icon: Laptop, go: () => router.push("/laptops") },
    { key: "pc", label: t("w.Sections.pc"), Icon: Cpu, go: () => router.push("/pc") },
    { key: "new", label: t("w.DaamHome.mRowNew"), Icon: PackageCheck, go: () => router.navigate("/") },
    { key: "sell", label: t("w.DaamHome.mRowSell"), Icon: Tag, go: () => openWeb("/sell") },
    { key: "doctor", label: t("w.DaamHome.mRowDoctor"), Icon: Stethoscope, go: () => openWeb("/phone-doctor") },
    { key: "brands", label: t("w.DaamHome.mRowBrands"), Icon: Tags, go: () => router.navigate("/brands") },
    { key: "pta", label: t("w.DaamHome.mRowPta"), Icon: BadgeCheck, go: () => openWeb("/pta-guide") },
    { key: "safety", label: t("w.DaamHome.mRowSafety"), Icon: ShieldCheck, go: () => openWeb("/safety") },
  ].map((d) => ({ key: d.key, label: d.label, go: d.go, art: <HeadIcon Icon={d.Icon} strokeWidth={1.6} /> }));
  const scenes = [
    {
      key: "check",
      image: `${RENDER_BASE}market/market-check.png`,
      title: t("w.DaamHome.mCheckTitle"),
      sub: t("w.DaamHome.mCheckSub"),
      cta: t("w.DaamHome.mCheckCta"),
      go: () => openWeb("/safety"),
    },
    {
      key: "sell",
      image: `${RENDER_BASE}market/sell.png`,
      title: t("w.DaamHome.mSellTitle"),
      sub: t("w.DaamHome.sellerBody"),
      cta: t("w.DaamHome.startSelling").replace(/\s*→$/, ""),
      go: () => openWeb("/sell"),
    },
  ];
  const total = fresh.data?.total ?? 0;

  return (
    <ScreenScroll header={<MarketHeader />}>
      <ApHead title={t("w.DaamHome.mTitle")} items={doors} nowrap />

      {/* scene with search */}
      <View style={styles.wrap}>
        <View style={styles.scene}>
          <Image source={`${RENDER_BASE}market/market-hero.png`} style={StyleSheet.absoluteFill} contentFit="cover" contentPosition={{ left: "70%", top: "50%" }} />
          <Svg style={StyleSheet.absoluteFill} pointerEvents="none">
            <Defs>
              <LinearGradient id="fade" x1="0" y1="0" x2="1" y2="0">
                <Stop offset="0" stopColor="#FFFFFF" stopOpacity="0.92" />
                <Stop offset="0.38" stopColor="#FFFFFF" stopOpacity="0.72" />
                <Stop offset="0.64" stopColor="#FFFFFF" stopOpacity="0" />
              </LinearGradient>
            </Defs>
            <Rect x="0" y="0" width="100%" height="100%" fill="url(#fade)" />
          </Svg>
          <View style={styles.sceneCopy}>
            <H2>
              {t("w.DaamHome.mHeroA")}{" "}
              <T s={32} lh={34.24} w={600} ls={-0.64} c="grey" h>
                {t("w.DaamHome.mHeroB")}
              </T>
            </H2>
            <T s={17} lh={22.61} ls={-0.255} style={styles.lead}>
              {t("w.DaamHome.mHeroSub")}
            </T>
            <View style={styles.search}>
              <Search size={18} color={colors.grey} strokeWidth={2} />
              <TextInput
                value={q}
                onChangeText={setQ}
                onSubmitEditing={find}
                placeholder={t("w.DaamHome.searchPlaceholder")}
                placeholderTextColor={colors.grey}
                returnKeyType="search"
                style={styles.input}
              />
              <PressScale onPress={find} accessibilityRole="button" style={styles.btnSm}>
                <T s={14} lh={21} ls={-0.28} c="paper">
                  {t("w.DaamHome.findPhones")}
                </T>
              </PressScale>
            </View>
          </View>
        </View>
      </View>

      {/* fresh listings */}
      <View style={styles.band}>
        <View style={styles.rowHead}>
          <H2>{t("w.DaamHome.fresh")}</H2>
          <ApLink label={t("w.DaamHome.viewAll").replace(/\s*→$/, "")} onPress={() => router.push("/market/phones")} />
        </View>
        <View style={styles.cards}>
          {(fresh.data?.items ?? []).map((l, i) => (
            <StoreIn key={l.id} index={i}>
              <MarketListingCard l={l} width={cardW} />
            </StoreIn>
          ))}
        </View>
      </View>

      {/* dark Phone Doctor scene */}
      <View style={[styles.dark, { minHeight: 1.12 * height }]}>
        <Svg style={StyleSheet.absoluteFill} pointerEvents="none">
          <Defs>
            <RadialGradient id="beam" cx="66%" cy="0%" rx="18%" ry="60%">
              <Stop offset="0" stopColor="#D2DCFF" stopOpacity="0.18" />
              <Stop offset="0.7" stopColor="#D2DCFF" stopOpacity="0" />
            </RadialGradient>
          </Defs>
          <Rect x="0" y="0" width="100%" height="100%" fill="url(#beam)" />
        </Svg>
        <View style={[styles.darkPhone, { width: 0.76 * width, start: 0.12 * width }]}>
          <Image source={`${RENDER_BASE}galaxy-s24-ultra/back-3q-v2.png`} style={styles.fill} contentFit="contain" />
        </View>
        <View style={styles.darkCopy}>
          <T s={21} lh={31.5} w={600} c="pearl">
            {t("w.DaamHome.mDarkName")}
          </T>
          <T s={48} lh={48} w={600} ls={-1.44} c="pearl" h style={styles.darkH}>
            {t("w.DaamHome.mDarkLine")}
          </T>
          <View style={styles.stats}>
            {(
              [
                [String(total), t("w.DaamHome.mStatListings")],
                ["6", t("w.DaamHome.mStatCities")],
                [t("w.DaamHome.mFree"), t("w.DaamHome.mStatFree")],
              ] as const
            ).map(([dd, dt]) => (
              <View key={dt}>
                <T s={28} lh={42} w={600} ls={-0.56} c="pearl">
                  {dd}
                </T>
                <T s={14} lh={21} style={styles.darkDt}>
                  {dt}
                </T>
              </View>
            ))}
          </View>
        </View>
        <View style={styles.buybar}>
          <View style={styles.flex1}>
            <T s={14} lh={18.2} w={700} c="pearl">
              {t("w.DaamHome.mDarkName")}
            </T>
            <T s={12} lh={15.6} style={styles.darkDt}>
              {t("w.DaamHome.mDarkNote")}
            </T>
          </View>
          <PressScale onPress={() => openWeb("/phone-doctor")} accessibilityRole="link" style={styles.limeBtn}>
            <T s={17} lh={25.5} ls={-0.34} c="plum">
              {t("w.DaamHome.mDarkCta")}
            </T>
          </PressScale>
        </View>
      </View>

      {/* scene tiles */}
      <View style={styles.tilesSec}>
        <H2>{t("w.DaamHome.mScenesTitle")}</H2>
        <View style={styles.tiles}>
          {scenes.map((s) => (
            <PressScale key={s.key} scaleTo={0.985} onPress={s.go} accessibilityRole="link" style={[styles.tile, { paddingBottom: 0.64 * width + 18 }]}>
              <Image source={s.image} style={[styles.tileImg, { height: 0.64 * width }]} contentFit="cover" />
              <T s={26} lh={28.6} w={600} ls={-0.52} h>
                {s.title}
              </T>
              <T s={17} lh={22.95} ls={-0.352} c="slate" style={styles.tileSub}>
                {s.sub}
              </T>
              <View style={styles.tileLink}>
                <T s={17} lh={25.5} ls={-0.352} c="plum">
                  {s.cta}
                </T>
                <ChevronRight size={15.3} color={colors.plum} strokeWidth={2} />
              </View>
            </PressScale>
          ))}
        </View>
      </View>

      {/* campaigns */}
      <View style={styles.campaign}>
        <H2>{t("w.DaamHome.mCampaign")}</H2>
        <Campaigns width={width - 2 * WRAP} />
      </View>

      <BrandBand
        title={t("w.DaamHome.mBrandsTitle")}
        onBrand={(slug) => router.push({ pathname: "/market/phones", params: { brand: slug } })}
      />

      <View style={styles.final}>
        <H2 style={styles.finalH}>{t("w.DaamHome.mFinalTitle")}</H2>
        <View style={styles.finalCtas}>
          <PressScale onPress={() => router.push("/market/phones")} accessibilityRole="link" style={[styles.btn, styles.btnPlum]}>
            <T s={17} lh={25.5} ls={-0.34} c="paper">
              {t("w.DaamHome.findPhones")}
            </T>
          </PressScale>
          <PressScale onPress={() => openWeb("/sell")} accessibilityRole="link" style={styles.btn}>
            <T s={17} lh={25.5} ls={-0.34} c="plum">
              {t("w.DaamHome.startSelling").replace(/\s*→$/, "")}
            </T>
            <ChevronRight size={15.3} color={colors.plum} strokeWidth={2} />
          </PressScale>
        </View>
      </View>
      <MarketFooter />
    </ScreenScroll>
  );
}

/** Pakfon's own campaign slides (website HeroCarousel): auto-advances every 5 s. */
function Campaigns({ width }: { width: number }) {
  const ref = useRef<FlatList<string>>(null);
  const [i, setI] = useState(0);
  const reduced = useReducedMotion();
  const h = width / 2;
  useEffect(() => {
    const id = setInterval(() => {
      setI((n) => {
        const next = (n + 1) % CAMPAIGNS.length;
        ref.current?.scrollToOffset({ offset: next * width, animated: !reduced });
        return next;
      });
    }, 5000);
    return () => clearInterval(id);
  }, [reduced, width]);
  return (
    <View style={[styles.campFrame, { width, height: h }]}>
      <FlatList
        ref={ref}
        data={CAMPAIGNS}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        keyExtractor={(u) => u}
        onMomentumScrollEnd={(e) => setI(Math.round(e.nativeEvent.contentOffset.x / width))}
        renderItem={({ item }) => <Image source={item} style={{ width, height: h }} contentFit="cover" />}
      />
      <View style={styles.dots}>
        {CAMPAIGNS.map((c, n) => (
          <View key={c} style={[styles.dot, n === i && styles.dotOn]} />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { width: "100%", height: "100%" },
  flex1: { flex: 1 },
  wrap: { paddingHorizontal: WRAP },
  scene: { marginTop: 28, minHeight: 620, borderRadius: 28, overflow: "hidden", backgroundColor: colors.pearl },
  sceneCopy: { paddingVertical: 36, paddingHorizontal: 24 },
  lead: { marginTop: 14 },
  search: {
    marginTop: 28,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingVertical: 6,
    paddingEnd: 6,
    paddingStart: 18,
    borderRadius: 980,
    backgroundColor: colors.paper,
    boxShadow: "0px 1px 0px rgba(0,0,0,0.04), 0px 18px 40px -26px rgba(0,0,0,0.35)",
  },
  input: { flex: 1, minWidth: 0, fontFamily: fonts.sans, fontSize: 16, color: colors.ink, paddingVertical: 8 },
  btnSm: { backgroundColor: colors.plum, borderRadius: 980, paddingVertical: 8, paddingHorizontal: 16, borderWidth: 1, borderColor: colors.plum },
  band: { marginTop: 64, backgroundColor: colors.pearl, paddingVertical: 64, paddingHorizontal: WRAP },
  rowHead: { flexDirection: "row", alignItems: "baseline", justifyContent: "space-between", flexWrap: "wrap", gap: 16 },
  cards: { marginTop: 36, flexDirection: "row", flexWrap: "wrap", gap: 12 },
  dark: { backgroundColor: "#000000", overflow: "hidden", justifyContent: "flex-end" },
  darkPhone: { position: "absolute", bottom: "34%", height: "52%" },
  darkCopy: { paddingHorizontal: WRAP, paddingBottom: 110 },
  darkH: { marginTop: 6, maxWidth: 280 },
  stats: { marginTop: 28, flexDirection: "row", gap: 24 },
  darkDt: { color: "#A1A1A6" },
  buybar: {
    position: "absolute",
    start: 16,
    end: 16,
    bottom: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 18,
    paddingVertical: 10,
    paddingEnd: 10,
    paddingStart: 22,
    borderRadius: 980,
    backgroundColor: "rgba(42,42,45,0.72)",
  },
  limeBtn: { backgroundColor: colors.lime, borderRadius: 980, paddingVertical: 12, paddingHorizontal: 22 },
  tilesSec: { paddingTop: 80, paddingHorizontal: WRAP, paddingBottom: 60 },
  tiles: { marginTop: 36, gap: 14 },
  tile: { backgroundColor: colors.pearl, borderRadius: 28, overflow: "hidden", paddingTop: 26, paddingHorizontal: 24 },
  tileImg: { position: "absolute", start: 0, end: 0, bottom: 0, width: "100%" },
  tileSub: { marginTop: 6, maxWidth: 272 },
  tileLink: { marginTop: 12, flexDirection: "row", alignItems: "center" },
  campaign: { paddingHorizontal: WRAP, paddingBottom: 70 },
  campFrame: { marginTop: 32, borderRadius: 28, overflow: "hidden" },
  dots: { position: "absolute", bottom: 12, alignSelf: "center", flexDirection: "row", gap: 6, padding: 6, borderRadius: 980, backgroundColor: "rgba(255,255,255,0.6)" },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: "rgba(29,29,31,0.3)" },
  dotOn: { width: 22, backgroundColor: colors.paper },
  final: { paddingVertical: 80, paddingHorizontal: WRAP, alignItems: "center" },
  finalH: { textAlign: "center", marginBottom: 28 },
  finalCtas: { flexDirection: "row", flexWrap: "wrap", justifyContent: "center", gap: 12 },
  btn: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 980,
    borderWidth: 1,
    borderColor: colors.plum,
    paddingVertical: 12,
    paddingHorizontal: 22,
  },
  btnPlum: { backgroundColor: colors.plum },
});
