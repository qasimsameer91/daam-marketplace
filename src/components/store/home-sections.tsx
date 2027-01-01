import { router } from "expo-router";
import { Image } from "@/components/remote-image";
import { ChevronRight, Cpu, Grid2x2, Laptop, Stethoscope, type LucideIcon } from "lucide-react-native";
import { useState, type ReactNode } from "react";
import { Pressable, ScrollView, StyleSheet, View, useWindowDimensions } from "react-native";
import Animated, { useAnimatedRef, useAnimatedStyle } from "react-native-reanimated";
import { PressScale, useScrollMotion, useTimed, viewportTop } from "@/components/motion/scroll-motion";
import { T } from "@/components/t";
import { useI18n } from "@/hooks/use-i18n";
import { useOpenWeb } from "@/hooks/use-open-web";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { formatPKR } from "@/lib/domain/pricing";
import {
  BEST_PRICE_PHONES,
  FEATURED_PHONES,
  FINDER_PHONE,
  STORE_BRANDS,
  TILE_RISE_RANGE,
  TILE_TOP_IMAGE,
  WHY_IMAGES,
  brandTileImage,
  rangeProgress,
  type MotionPhone,
} from "@/lib/store-config";
import { physicalEdge } from "@/lib/rtl";
import { colors, WRAP } from "@/lib/theme";

/** `.ap-h2`: 32/34.24, weight 600, -0.64 px. */
export function H2({ children, style }: { children: ReactNode; style?: object }) {
  return (
    <T s={32} lh={34.24} w={600} ls={-0.64} h balance accessibilityRole="header" style={style}>
      {children}
    </T>
  );
}

/** `.ap-link`: plum 17 px link with a chevron (mirrored in Urdu). */
export function ApLink({ label, onPress, style }: { label: string; onPress: () => void; style?: object }) {
  const { locale } = useI18n();
  return (
    <Pressable onPress={onPress} accessibilityRole="link" style={[styles.link, style]} hitSlop={6}>
      <T s={17} lh={25.5} ls={-0.352} c="plum">
        {label}
      </T>
      <ChevronRight size={15.3} color={colors.plum} strokeWidth={2} style={locale === "ur" ? styles.flip : undefined} />
    </Pressable>
  );
}

/* ---------------- Title + model row ---------------- */

export function StoreTitleRow({ onAll }: { onAll: () => void }) {
  const { t } = useI18n();
  const openWeb = useOpenWeb();
  const icon = (Icon: LucideIcon) => (
    <View style={[styles.modelImg, styles.modelIcon]}>
      <Icon size={26} color={colors.plum} strokeWidth={2} />
    </View>
  );
  const items: HeadItem[] = [
    { key: "laptops", label: t("w.StoreLaptops.entry"), art: icon(Laptop), go: () => router.push("/laptops") },
    { key: "pc", label: t("w.StorePc.entry"), art: icon(Cpu), go: () => router.push("/pc") },
    ...FEATURED_PHONES.map((p) => ({
      key: p.slugId,
      label: p.short,
      art: (
        <View style={styles.modelImg}>
          <Image source={`${p.render}pair.png`} style={styles.fill} contentFit="contain" />
        </View>
      ),
      go: () => router.push({ pathname: "/phone/[slugId]", params: { slugId: p.slugId } }),
    })),
    { key: "all", label: t("w.Landing.allPhones"), art: icon(Grid2x2), go: onAll },
    { key: "finder", label: t("w.Landing.finder"), art: icon(Stethoscope), go: () => openWeb("/phone-doctor") },
  ];
  return <ApHead title={t("w.Landing.title")} items={items} />;
}

export interface HeadItem {
  key: string;
  label: string;
  art: ReactNode;
  go: () => void;
}

/** `.ap-head`: the big page title and the sideways row of model/door icons under it. */
export function ApHead({ title, items, nowrap = false }: { title: string; items: HeadItem[]; nowrap?: boolean }) {
  return (
    <View style={styles.head}>
      <T s={48} lh={50.4} w={600} ls={-0.72} h balance accessibilityRole="header" style={styles.headTitle}>
        {title}
      </T>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.models}>
        {items.map((it) => (
          <Pressable key={it.key} onPress={it.go} accessibilityRole="link" style={nowrap ? styles.modelAuto : styles.model}>
            {it.art}
            <T
              s={13}
              lh={19.5}
              w={500}
              ls={-0.352}
              align="center"
              numberOfLines={nowrap ? 1 : 2}
              style={nowrap ? styles.modelLabelAuto : styles.modelLabel}
            >
              {it.label}
            </T>
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );
}

/** A 64 px pearl icon square of the model row. */
export function HeadIcon({ Icon, strokeWidth = 2 }: { Icon: LucideIcon; strokeWidth?: number }) {
  return (
    <View style={[styles.modelImg, styles.modelIcon]}>
      <Icon size={26} color={colors.plum} strokeWidth={strokeWidth} />
    </View>
  );
}

/* ---------------- Shop by brand ---------------- */

export function BrandBand({ title, onBrand }: { title?: string; onBrand?: (slug: string) => void } = {}) {
  const { t } = useI18n();
  const { width } = useWindowDimensions();
  const tileW = (width - 2 * WRAP - 20) / 3;
  return (
    <View style={styles.band}>
      <View style={styles.wrap}>
        <H2>{title ?? t("w.Landing.brandsTitle")}</H2>
        <View style={styles.brandGrid}>
          {STORE_BRANDS.map((b) => (
            <PressScale
              key={b.slug}
              scaleTo={0.98}
              onPress={() => (onBrand ? onBrand(b.slug) : router.push({ pathname: "/store", params: { brand: b.slug } }))}
              accessibilityRole="link"
              style={[styles.brandTile, { width: tileW }]}
            >
              <View style={{ width: tileW - 12, height: tileW - 12 }}>
                <Image source={brandTileImage(b.slug)} style={styles.fill} contentFit="contain" />
              </View>
              <T s={13} lh={19.5} w={500} ls={-0.352} align="center" style={styles.brandName}>
                {b.name}
              </T>
            </PressScale>
          ))}
        </View>
      </View>
    </View>
  );
}

/* ---------------- Find yours. (tiles) ---------------- */

export function StoreTiles() {
  const { t } = useI18n();
  const openWeb = useOpenWeb();
  const { width } = useWindowDimensions();
  const imgH = 0.64 * width;
  const tiles = [
    {
      key: "top",
      title: t("w.DaamStore.tileTopTitle"),
      sub: t("w.DaamStore.tileTopSub"),
      cta: t("w.DaamStore.tileShop"),
      go: () => router.push({ pathname: "/store", params: { sort: "high" } }),
      art: (
        <Image
          source={TILE_TOP_IMAGE}
          style={[styles.tileImg, { height: imgH }]}
          contentFit="cover"
          contentPosition={{ left: "72%", top: "78%" }}
        />
      ),
    },
    {
      key: "budget",
      title: t("w.DaamStore.tileBudgetTitle"),
      sub: t("w.DaamStore.tileBudgetSub"),
      cta: t("w.DaamStore.tileShop"),
      go: () => router.push({ pathname: "/store", params: { sort: "low" } }),
      art: <TileArt kind="budget" height={imgH} />,
    },
    {
      key: "finder",
      title: t("w.DaamStore.tileFinderTitle"),
      sub: t("w.DaamStore.tileFinderSub"),
      cta: t("w.DaamStore.tileAsk"),
      go: () => openWeb("/phone-doctor"),
      art: <TileArt kind="finder" height={imgH} />,
    },
  ];
  return (
    <View style={styles.tilesSec}>
      <H2>{t("w.DaamStore.tilesTitle")}</H2>
      <View style={styles.tiles}>
        {tiles.map((tile) => (
          <PressScale
            key={tile.key}
            scaleTo={0.985}
            onPress={tile.go}
            accessibilityRole="link"
            style={[styles.tile, { paddingBottom: imgH + 18 }]}
          >
            {tile.art}
            <T s={26} lh={28.6} w={600} ls={-0.52} h>
              {tile.title}
            </T>
            <T s={17} lh={22.95} ls={-0.352} c="slate" style={styles.tileSub}>
              {tile.sub}
            </T>
            <View style={styles.tileLink}>
              <T s={17} lh={25.5} ls={-0.352} c="plum">
                {tile.cta}
              </T>
              <ChevronRight size={15.3} color={colors.plum} strokeWidth={2} />
            </View>
          </PressScale>
        ))}
      </View>
    </View>
  );
}

/** Phones rising into "Best prices" / "Which phone?" from below the card's edge (scroll-driven). */
function TileArt({ kind, height }: { kind: "budget" | "finder"; height: number }) {
  const { locale } = useI18n();
  const { width } = useWindowDimensions();
  const m = useScrollMotion();
  const reduced = useReducedMotion();
  const ref = useAnimatedRef<View>();
  const cardW = width - 2 * WRAP;
  const dir = locale === "ur" ? -1 : 1;
  const phones: { phone: MotionPhone; x: number; w: number; sx: number; bottom?: number; top?: number; z: number }[] =
    kind === "budget"
      ? [
          { phone: BEST_PRICE_PHONES[0]!, x: 0.15, w: 0.33, sx: -1, bottom: -0.07 * height, z: 2 },
          { phone: BEST_PRICE_PHONES[1]!, x: 0.48, w: 0.35, sx: 1, bottom: -0.38 * height, z: 1 },
        ]
      : [{ phone: FINDER_PHONE, x: 0.12, w: 0.76, sx: 0, top: 6, z: 1 }];
  const progress = useAnimatedStyle(() => ({ opacity: 1 }));
  return (
    <View ref={ref} collapsable={false} style={[styles.art, { height }]} pointerEvents="none">
      <Animated.View style={[StyleSheet.absoluteFill, progress]}>
        {phones.map((p) => (
          <RisingPhone key={p.phone.src} p={p} cardW={cardW} dir={dir} artRef={ref} m={m} reduced={reduced} />
        ))}
      </Animated.View>
    </View>
  );
}

function RisingPhone({
  p,
  cardW,
  dir,
  artRef,
  m,
  reduced,
}: {
  p: { phone: MotionPhone; x: number; w: number; sx: number; bottom?: number; top?: number; z: number };
  cardW: number;
  dir: number;
  artRef: ReturnType<typeof useAnimatedRef<View>>;
  m: ReturnType<typeof useScrollMotion>;
  reduced: boolean;
}) {
  const w = p.w * cardW;
  const h = w * (p.phone.height / p.phone.width);
  const a = useAnimatedStyle(() => {
    if (!m || reduced) return { transform: [{ translateX: 0 }, { translateY: 0 }] };
    const box = viewportTop(m, artRef);
    const t = box ? rangeProgress(box.top, box.height, m.viewportH.value, TILE_RISE_RANGE) : 1;
    return { transform: [{ translateX: p.sx * dir * 0.1 * w * (1 - t) }, { translateY: 1.04 * h * (1 - t) }] };
  });
  return (
    <Animated.View
      style={[
        styles.risePhone,
        { [physicalEdge(dir < 0 ? "right" : "left")]: p.x * cardW, width: w, height: h, zIndex: p.z },
        p.bottom !== undefined ? { bottom: p.bottom } : { top: p.top },
        a,
      ]}
    >
      <Image source={p.phone.src} style={[styles.fill, styles.riseShadow]} contentFit="contain" />
    </Animated.View>
  );
}

/* ---------------- Explore the lineup. ---------------- */

export function LineupBand({ onAll }: { onAll: () => void }) {
  const { t } = useI18n();
  const open = (slugId: string) => router.push({ pathname: "/phone/[slugId]", params: { slugId } });
  return (
    <View style={[styles.band, styles.lineupBand]}>
      <View style={styles.wrap}>
        <H2>{t("w.Landing.lineupTitle")}</H2>
        <ApLink label={t("w.Landing.lineupAll")} onPress={onAll} style={styles.lineupAll} />
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.lineup}>
        {FEATURED_PHONES.map((p) => (
          <View key={p.slugId} style={styles.card}>
            <Pressable onPress={() => open(p.slugId)} style={styles.cardImg} accessibilityLabel={p.name}>
              <Image source={`${p.render}lineup.png`} style={styles.fill} contentFit="contain" />
            </Pressable>
            <T s={12} lh={18} w={600} ls={0.48} c="brandOrange" upper align="center" style={styles.cardBrand}>
              {p.brand}
            </T>
            <T s={24} lh={36} w={600} ls={-0.48} align="center" h style={styles.cardName}>
              {p.short}
            </T>
            <T s={17} lh={25.5} ls={-0.352} align="center" style={styles.cardPrice}>
              {formatPKR(p.pricePkr)}
            </T>
            <View style={styles.cardCtas}>
              <PressScale onPress={() => open(p.slugId)} accessibilityRole="link" style={styles.btnSm}>
                <T s={14} lh={21} ls={-0.28} c="paper">
                  {t("w.Landing.learn")}
                </T>
              </PressScale>
              <ApLink label={t("w.Landing.buy")} onPress={() => open(p.slugId)} />
            </View>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

/* ---------------- Why buy from Pakfon. ---------------- */

export function WhyBuy() {
  const { t } = useI18n();
  const [tab, setTab] = useState(0);
  const items = [1, 2, 3, 4].map((n, i) => ({
    k: t(`w.Landing.ch${n}k`),
    h: t(`w.Landing.ch${n}h`),
    p: t(`w.Landing.ch${n}p`),
    img: WHY_IMAGES[i]!,
  }));
  return (
    <View style={[styles.wrap, styles.hl]}>
      <H2>{t("w.Landing.hlTitle")}</H2>
      <View style={styles.hlCard}>
        <View style={styles.hlStage}>
          {items.map((it, i) => (
            <WhyImage key={it.img} src={it.img} on={i === tab} />
          ))}
        </View>
        <View style={styles.hlText}>
          <T s={28} lh={30.8} w={600} ls={-0.56} h balance accessibilityLiveRegion="polite">
            {items[tab]!.h}
          </T>
          <T s={17} lh={25.5} ls={-0.352} c="slate" style={styles.hlP}>
            {items[tab]!.p}
          </T>
        </View>
        <View style={styles.tabs} accessibilityRole="tablist">
          {items.map((it, i) => (
            <Pressable
              key={it.k}
              onPress={() => setTab(i)}
              accessibilityRole="tab"
              accessibilityState={{ selected: i === tab }}
              style={[styles.tab, i === tab && styles.tabOn]}
            >
              <T s={13} lh={19.5} ls={-0.352}>
                {it.k}
              </T>
            </Pressable>
          ))}
        </View>
      </View>
    </View>
  );
}

function WhyImage({ src, on }: { src: string; on: boolean }) {
  const reduced = useReducedMotion();
  const fade = useTimed(on, 600);
  const zoom = useTimed(on, reduced ? 0 : 900);
  const a = useAnimatedStyle(() => ({
    opacity: fade.value,
    transform: [{ scale: 1.04 - 0.04 * zoom.value }],
  }));
  return (
    <Animated.View style={[StyleSheet.absoluteFill, a]} pointerEvents="none">
      <Image source={src} style={styles.fill} contentFit="cover" />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  fill: { width: "100%", height: "100%" },
  flip: { transform: [{ scaleX: -1 }] },
  wrap: { paddingHorizontal: WRAP },
  link: { flexDirection: "row", alignItems: "center", alignSelf: "flex-start" },
  head: { paddingTop: 48 },
  headTitle: { paddingHorizontal: WRAP },
  models: { paddingHorizontal: WRAP, gap: 18, paddingBottom: 8, marginTop: 36 },
  model: { width: 76, alignItems: "center" },
  modelImg: { width: 64, height: 64 },
  modelIcon: { backgroundColor: colors.pearl, borderRadius: 16, alignItems: "center", justifyContent: "center" },
  modelLabel: { marginTop: 10, width: 76 },
  modelAuto: { minWidth: 76, alignItems: "center" },
  modelLabelAuto: { marginTop: 10 },
  band: { backgroundColor: colors.pearl, paddingVertical: 64, marginTop: 64 },
  brandGrid: { marginTop: 36, flexDirection: "row", flexWrap: "wrap", gap: 10 },
  brandTile: {
    backgroundColor: colors.paper,
    borderRadius: 18,
    paddingTop: 14,
    paddingHorizontal: 6,
    paddingBottom: 12,
    alignItems: "center",
  },
  brandName: { marginTop: 12 },
  tilesSec: { paddingTop: 80, paddingHorizontal: WRAP, paddingBottom: 60 },
  tiles: { marginTop: 36, gap: 14 },
  tile: {
    backgroundColor: colors.pearl,
    borderRadius: 28,
    overflow: "hidden",
    paddingTop: 26,
    paddingHorizontal: 24,
  },
  tileImg: { position: "absolute", start: 0, end: 0, bottom: 0, width: "100%" },
  tileSub: { marginTop: 6, maxWidth: 272 },
  tileLink: { marginTop: 12, flexDirection: "row", alignItems: "center" },
  art: { position: "absolute", start: 0, end: 0, bottom: 0, zIndex: 1 },
  risePhone: { position: "absolute" },
  riseShadow: { filter: "drop-shadow(0px 24px 24px rgba(29,29,31,0.18))" },
  lineupBand: { marginTop: 64 },
  lineupAll: { marginTop: 16 },
  lineup: { paddingHorizontal: WRAP, paddingBottom: 36, gap: 20, marginTop: 40 },
  card: { width: 260, backgroundColor: colors.paper, borderRadius: 24, paddingHorizontal: 24, paddingBottom: 30, alignItems: "center" },
  cardImg: { width: 212, height: 229 },
  cardBrand: { marginTop: 18 },
  cardName: { marginTop: 6 },
  cardPrice: { marginTop: 10 },
  cardCtas: { marginTop: 22, flexDirection: "row", alignItems: "center", gap: 20 },
  btnSm: {
    backgroundColor: colors.plum,
    borderColor: colors.plum,
    borderWidth: 1,
    borderRadius: 980,
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  hl: { marginTop: 64 },
  hlCard: { marginTop: 36, backgroundColor: colors.pearl, borderRadius: 28, overflow: "hidden", paddingBottom: 24 },
  hlStage: { height: 340 },
  hlText: { paddingHorizontal: 24, marginTop: 24 },
  hlP: { marginTop: 12 },
  tabs: {
    marginTop: 22,
    alignSelf: "center",
    flexDirection: "row",
    backgroundColor: colors.tabsTrack,
    borderRadius: 980,
    padding: 4,
    gap: 4,
  },
  tab: { paddingVertical: 7, paddingHorizontal: 12, borderRadius: 980 },
  tabOn: { backgroundColor: colors.paper, boxShadow: "0px 1px 4px 0px rgba(0,0,0,0.08)" },
});
