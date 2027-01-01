import { useQuery } from "@tanstack/react-query";
import { router, useLocalSearchParams } from "expo-router";
import { Image } from "@/components/remote-image";
import {
  Battery,
  BadgeCheck,
  Camera,
  ChevronRight,
  Cpu,
  GitCompareArrows,
  Package,
  PackageCheck,
  ShieldCheck,
  ShoppingCart,
  Smartphone,
  type LucideIcon,
} from "lucide-react-native";
import { useState } from "react";
import { FlatList, Pressable, StyleSheet, View, useWindowDimensions } from "react-native";
import { PressScale, ScrollIn, StoreIn } from "@/components/motion/scroll-motion";
import { ScreenScroll } from "@/components/screen-scroll";
import { StoreFooter } from "@/components/shell/store-footer";
import { StoreHeader } from "@/components/shell/store-header";
import { CutoutPhoto, SpecLine, priceLabel } from "@/components/store/catalog";
import { EmptyState, ErrorState } from "@/components/states";
import { T } from "@/components/t";
import { useCart } from "@/hooks/use-cart";
import { useI18n } from "@/hooks/use-i18n";
import { useOpenWeb } from "@/hooks/use-open-web";
import { api, ApiError } from "@/lib/api/client";
import type { StorePhoneDetail } from "@/lib/api/types";
import { launchParts, overviewTiles } from "@/lib/domain/overview";
import { NETWORK_LOCK_META, PTA_STATUS_META } from "@/lib/domain/pta";
import { colors } from "@/lib/theme";

const PAD = 20;

function sizeLabel(gb: number): string {
  return gb >= 1024 ? `${gb / 1024}TB` : `${gb}GB`;
}
function variantLabel(v: { ram: number | null; storage: number }): string {
  return v.ram ? `${sizeLabel(v.ram)} / ${sizeLabel(v.storage)}` : sizeLabel(v.storage);
}

/** "Price for <v>{variant}</v>" → plain text with the variant in bold. */
function RichVariant({ template, variant }: { template: string; variant: string }) {
  const [before, rest = ""] = template.split("<v>");
  const after = rest.split("</v>")[1] ?? "";
  return (
    <T s={13} lh={19.5} ls={-0.352} c="slate">
      {before}
      <T s={13} lh={19.5} w={600} ls={-0.352}>
        {variant}
      </T>
      {after}
    </T>
  );
}

/**
 * Store phone page (website /store/[slugId]): sticky name bar with Buy, breadcrumb, gallery, buy
 * box (badges, name, price, colour and memory pickers, Add to cart / Buy now, highlights), the "at
 * a glance" band, specifications and similar phones. Checkout is on the website: Buy opens it.
 */
export default function StorePhoneScreen() {
  const { slugId } = useLocalSearchParams<{ slugId: string }>();
  const { t } = useI18n();
  const openWeb = useOpenWeb();
  const query = useQuery({ queryKey: ["phone", slugId], queryFn: () => api.storePhone(String(slugId)) });
  const p = query.data;
  const notFound = query.error instanceof ApiError && query.error.kind === "not_found";
  const webPath = p?.webPath ?? `/store/${String(slugId)}`;

  return (
    <View style={styles.screen}>
      <StoreHeader />
      <View style={styles.subnav}>
        <T s={17} lh={25.5} w={600} ls={-0.34} numberOfLines={1} style={styles.flex1}>
          {p?.name ?? ""}
        </T>
        <PressScale onPress={() => openWeb(webPath)} accessibilityRole="link" style={styles.subBuy}>
          <T s={12} lh={18} ls={-0.24} c="paper">
            {t("w.Landing.buy")}
          </T>
        </PressScale>
      </View>
      <ScreenScroll>
        {p ? (
          <PhoneBody p={p} />
        ) : query.isPending ? (
          <View style={styles.main}>
            <View style={[styles.gallery, styles.skel]} />
          </View>
        ) : notFound ? (
          <EmptyState title={t("detail.notFoundTitle")} actionLabel={t("app.openWebsite")} onAction={() => openWeb(webPath)} />
        ) : (
          <ErrorState onRetry={() => void query.refetch()} />
        )}
        <StoreFooter />
      </ScreenScroll>
    </View>
  );
}

function PhoneBody({ p }: { p: StorePhoneDetail }) {
  const { t, locale } = useI18n();
  const openWeb = useOpenWeb();
  const cart = useCart();
  const { width } = useWindowDimensions();
  const galleryW = width - 2 * PAD;
  const [shot, setShot] = useState(0);
  const [color, setColor] = useState(0);
  const [variant, setVariant] = useState(0);
  const inCart = cart.has(p.slugId);
  const item = { id: p.slugId, name: p.name, pricePkr: p.pricePkr, image: p.image, webPath: p.webPath };

  const specs: Record<string, string> = {};
  for (const g of p.specGroups) for (const r of g.rows) specs[r.key] = r.value;
  const tiles = overviewTiles(specs, p.specs);
  const launch = launchParts(p.launch);
  const when = launch
    ? new Intl.DateTimeFormat(locale === "ur" ? "ur-PK" : "en-PK", { year: "numeric", month: "long" }).format(
        new Date(launch.year, Math.max(0, launch.month - 1), 1),
      )
    : null;
  const tileIcon: Record<string, LucideIcon> = { display: Smartphone, camera: Camera, battery: Battery, performance: Cpu };
  const tileSub = (key: string, sub?: string) =>
    key === "camera" && sub
      ? t("w.DaamStore.overview.front", { mp: sub })
      : key === "battery" && sub
        ? t("w.DaamStore.overview.charging", { w: sub })
        : sub;
  const variants = p.variants.length ? p.variants : [];
  const highlights: [LucideIcon, string][] = [
    [Package, t("w.DaamStore.hlSealed")],
    [BadgeCheck, t("w.DaamStore.hlPta")],
    [ShieldCheck, t("w.DaamStore.hlSoldByDaam")],
  ];
  const similar = useQuery({
    queryKey: ["similar", p.slugId],
    queryFn: () =>
      api.storePhones({
        inStock: true,
        minPrice: Math.round(p.pricePkr * 0.75),
        maxPrice: Math.round(p.pricePkr * 1.25),
        pageSize: 9,
      }),
    enabled: p.pricePkr > 0,
  });
  const similarItems = (similar.data?.items ?? []).filter((x) => x.slugId !== p.slugId).slice(0, 8);
  const cardW = (width - 2 * PAD - 16) / 2;

  return (
    <View style={styles.main}>
      {/* breadcrumb */}
      <View style={styles.crumbs}>
        <Pressable onPress={() => router.navigate("/")} style={styles.crumb}>
          <T s={14} lh={20} ls={-0.352} c="slate">
            {t("w.DaamStore.storeName")}
          </T>
        </Pressable>
        <ChevronRight size={16} color={colors.slate} strokeWidth={2} style={locale === "ur" ? styles.flip : undefined} />
        <Pressable onPress={() => router.push({ pathname: "/store", params: { brand: p.brand } })} style={styles.crumb}>
          <T s={14} lh={20} ls={-0.352} c="slate">
            {p.brandName}
          </T>
        </Pressable>
      </View>

      {/* gallery */}
      <View style={styles.gallery}>
        <FlatList
          data={p.gallery.length ? p.gallery : p.image ? [p.image] : []}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          keyExtractor={(u) => u}
          onMomentumScrollEnd={(e) => setShot(Math.round(e.nativeEvent.contentOffset.x / galleryW))}
          renderItem={({ item: uri }) => (
            <Image source={uri} width={960} style={{ width: galleryW, height: galleryW * 1.25 }} contentFit="cover" transition={200} />
          )}
        />
        {p.gallery.length > 1 ? (
          <View style={styles.counter}>
            <T s={13} lh={18} ls={-0.352}>
              {`${shot + 1}/${p.gallery.length}`}
            </T>
          </View>
        ) : null}
      </View>

      {/* buy box */}
      <StoreIn style={styles.buybox}>
        <View style={styles.badges}>
          <View style={[styles.badge, styles.badgeLime]}>
            <PackageCheck size={14} color={colors.ink} strokeWidth={2} />
            <T s={12} lh={16} w={700} ls={-0.352}>
              {t("w.DaamStore.boxPackedNew")}
            </T>
          </View>
          <View style={styles.badge}>
            <Smartphone size={14} color={colors.ink} strokeWidth={2} />
            <T s={12} lh={16} w={700} ls={-0.352}>
              {p.brandName}
            </T>
          </View>
        </View>
        <T s={34} lh={35.7} w={600} ls={-0.68} h accessibilityRole="header">
          {p.name}
        </T>
        <View style={styles.gap4}>
          <T s={24} lh={36} w={500} ls={-0.352}>
            {priceLabel(t, p)}
          </T>
          {variants[0] ? <RichVariant template={t("w.DaamStore.pricedFor")} variant={variantLabel(variants[0])} /> : null}
        </View>
        {p.colors.length ? (
          <View style={styles.optGroup}>
            <T s={14} lh={20} w={600} ls={-0.352}>
              {t("w.DaamStore.colorLabel")}
              {"  "}
              <T s={14} lh={20} w={600} ls={-0.352}>
                {p.colors[color]?.name}
              </T>
            </T>
            <View style={styles.opts}>
              {p.colors.map((c, i) => {
                const on = i === color;
                return (
                  <Pressable
                    key={c.name}
                    onPress={() => setColor(i)}
                    accessibilityRole="button"
                    accessibilityState={{ selected: on }}
                    style={[styles.opt, on ? styles.optOn : styles.optOff]}
                  >
                    <View
                      style={[
                        styles.dot,
                        { backgroundColor: c.hex ?? colors.mist },
                        on && styles.dotOn,
                      ]}
                    />
                    <T s={14} lh={17} w={500} ls={-0.352} c={on ? "paper" : "ink"}>
                      {c.name}
                    </T>
                  </Pressable>
                );
              })}
            </View>
          </View>
        ) : null}
        {variants.length ? (
          <View style={styles.optGroup}>
            <T s={14} lh={20} w={600} ls={-0.352}>
              {t("w.DaamStore.variantLabel")}
              {"  "}
              {variantLabel(variants[variant]!)}
            </T>
            <View style={styles.opts}>
              {variants.map((v, i) => {
                const on = i === variant;
                return (
                  <Pressable
                    key={variantLabel(v)}
                    onPress={() => setVariant(i)}
                    accessibilityRole="button"
                    accessibilityState={{ selected: on }}
                    style={[styles.opt, on ? styles.optOn : styles.optOff]}
                  >
                    <View>
                      <T s={14} lh={17} w={500} ls={-0.352} c={on ? "paper" : "ink"}>
                        {variantLabel(v)}
                      </T>
                      {i > 0 ? (
                        <T s={11} lh={16.5} ls={-0.352} c={on ? "paper" : "slate"}>
                          {t("w.DaamStore.priceSoon")}
                        </T>
                      ) : null}
                    </View>
                  </Pressable>
                );
              })}
            </View>
          </View>
        ) : null}
        {p.available ? (
          <View style={styles.buyRow}>
            <PressScale
              onPress={() => cart.add(item)}
              disabled={inCart}
              accessibilityRole="button"
              style={[styles.buyBtn, inCart ? styles.buyDone : styles.buyWhite]}
            >
              <ShoppingCart size={18} color={colors.ink} strokeWidth={2} />
              <T s={15} lh={22} w={700} ls={-0.352}>
                {inCart ? t("w.DaamStore.inCart") : t("w.DaamStore.addToCart")}
              </T>
            </PressScale>
            <PressScale onPress={() => openWeb(p.webPath)} accessibilityRole="link" style={[styles.buyBtn, styles.buyLime]}>
              <T s={15} lh={22} w={700} ls={-0.352}>
                {t("w.DaamStore.buyNow")}
              </T>
            </PressScale>
          </View>
        ) : (
          <View style={[styles.buyBtn, styles.buyOff]}>
            <T s={15} lh={22} w={700} c="slate">
              {p.comingSoon ? t("w.DaamStore.availableSoon") : t("w.DaamStore.notAvailable")}
            </T>
          </View>
        )}
        <PressScale onPress={() => openWeb(`/store/compare?add=${encodeURIComponent(p.slugId)}`)} accessibilityRole="link" style={styles.compare}>
          <GitCompareArrows size={16} color={colors.plum} strokeWidth={2} />
          <T s={14} lh={21} w={600} c="plum">
            {t("w.StoreCompare.toggleAdd")}
          </T>
        </PressScale>
        <View style={styles.hls}>
          {highlights.map(([Icon, label]) => (
            <View key={label} style={styles.hl}>
              <Icon size={20} color={colors.ink} strokeWidth={2} />
              <T s={15} lh={22.5} w={600} ls={-0.352} style={styles.flex1}>
                {label}
              </T>
            </View>
          ))}
        </View>
      </StoreIn>

      {/* at a glance */}
      {tiles.length >= 2 ? (
        <View style={styles.overview}>
          <T s={15} lh={22.5} w={600} ls={-0.352} c="brandOrange">
            {t("w.DaamStore.overview.eyebrow")}
          </T>
          <T s={30} lh={32.4} w={600} ls={-0.6} h balance style={styles.ovTitle}>
            {t("w.DaamStore.overview.title", { name: p.name })}
          </T>
          <T s={16} lh={24} ls={-0.352} c="slate" style={styles.ovIntro}>
            {when ? t("w.DaamStore.overview.intro", { date: when }) : t("w.DaamStore.overview.introNoDate")}
          </T>
          <View style={styles.ovGrid}>
            {tiles.map((tile, i) => {
              const Icon = tileIcon[tile.key]!;
              const sub = tileSub(tile.key, tile.sub);
              return (
                <ScrollIn key={tile.key} col={i % 2} style={{ width: (width - 2 * PAD - 12) / 2 }}>
                  <View style={styles.ovTile}>
                    <Icon size={26} color={colors.ink} strokeWidth={1.6} />
                    <View style={styles.ovBottom}>
                      <T s={14} lh={21} ls={-0.352} c="slate">
                        {t(`w.DaamStore.overview.${tile.key}`)}
                      </T>
                      <T s={26} lh={28.6} w={600} ls={-0.52} style={styles.mt6}>
                        {tile.value}
                      </T>
                      {sub ? (
                        <T s={14} lh={19.6} ls={-0.352} c="slate" style={styles.mt6}>
                          {sub}
                        </T>
                      ) : null}
                    </View>
                  </View>
                </ScrollIn>
              );
            })}
          </View>
        </View>
      ) : null}

      {/* specifications */}
      <View style={styles.specs}>
        <T s={28} lh={42} w={600} ls={-0.56} h style={styles.specsTitle}>
          {t("w.DaamStore.specsTitle")}
        </T>
        {(
          [
            [t("w.DaamStore.specBrand"), p.brandName],
            [t("w.DaamStore.specModel"), p.name],
            [t("w.DaamStore.specCondition"), t("w.DaamStore.conditionNew")],
            [
              t("w.DaamStore.specPta"),
              p.ptaStatus === "pta_approved" ? t("w.DaamStore.ptaApproved") : t(PTA_STATUS_META[p.ptaStatus].labelKey),
            ],
            [
              t("w.DaamStore.specNetwork"),
              p.networkLock === "factory_unlocked"
                ? t("w.DaamStore.factoryUnlocked")
                : t(NETWORK_LOCK_META[p.networkLock].labelKey),
            ],
          ] as const
        ).map(([k, v], i) => (
          <SpecRow key={k} k={k} v={v} first={i === 0} />
        ))}
        {p.specGroups.map((g) => (
          <View key={g.group} style={styles.group}>
            <T s={16} lh={24} w={600} ls={-0.32} h style={styles.groupTitle}>
              {t(`w.DaamStore.specGroups.${g.group}`)}
            </T>
            {g.rows.map((r, i) => (
              <SpecRow key={r.key} k={t(`w.DaamStore.specLabels.${r.key}`)} v={r.value} mono first={i === 0} />
            ))}
          </View>
        ))}
      </View>

      {/* similar phones */}
      {similarItems.length ? (
        <View style={styles.more}>
          <T s={24} lh={32} w={600} ls={-0.6} h style={styles.moreTitle}>
            {t("w.DaamStore.moreFromStore")}
          </T>
          <View style={styles.moreGrid}>
            {similarItems.map((s, i) => (
              <ScrollIn key={s.id} col={i % 4}>
                <PressScale
                  scaleTo={0.98}
                  onPress={() => router.push({ pathname: "/phone/[slugId]", params: { slugId: s.slugId } })}
                  accessibilityRole="link"
                  style={[styles.simCard, { width: cardW }]}
                >
                  <View style={{ height: (cardW * 3) / 4 }}>
                    <CutoutPhoto uri={s.image} padding={0.08 * cardW} />
                  </View>
                  <View style={styles.simBody}>
                    <T s={15} lh={22.5} w={700} ls={-0.352} numberOfLines={1}>
                      {s.name}
                    </T>
                    <SpecLine specs={s.specs} style={styles.mt2} />
                    <View style={styles.tag}>
                      <T s={14} lh={21} w={700} ls={-0.352}>
                        {priceLabel(t, s)}
                      </T>
                    </View>
                  </View>
                </PressScale>
              </ScrollIn>
            ))}
          </View>
        </View>
      ) : null}
    </View>
  );
}

function SpecRow({ k, v, mono, first }: { k: string; v: string; mono?: boolean; first?: boolean }) {
  return (
    <View style={[styles.row, !first && styles.rowLine]}>
      <T s={15} lh={22.5} ls={-0.352} c="slate" style={styles.rowK}>
        {k}
      </T>
      <T s={mono ? 14 : 15} lh={mono ? 21 : 22.5} w={600} ls={-0.352} style={styles.flex1}>
        {v}
      </T>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },
  flex1: { flex: 1 },
  flip: { transform: [{ scaleX: -1 }] },
  mt2: { marginTop: 2 },
  mt6: { marginTop: 6 },
  gap4: { gap: 4 },
  subnav: {
    minHeight: 53,
    paddingHorizontal: PAD,
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    backgroundColor: colors.bar,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  subBuy: { backgroundColor: colors.plum, borderRadius: 980, paddingVertical: 5, paddingHorizontal: 12, borderWidth: 1, borderColor: colors.plum },
  main: { paddingHorizontal: PAD, paddingTop: 24, paddingBottom: 64 },
  crumbs: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 4, marginBottom: 20 },
  crumb: { minHeight: 44, justifyContent: "center" },
  gallery: { width: "100%", aspectRatio: 4 / 5, borderRadius: 28, overflow: "hidden", backgroundColor: colors.pearl },
  skel: { backgroundColor: colors.mist },
  counter: {
    position: "absolute",
    end: 12,
    bottom: 12,
    backgroundColor: colors.paper,
    borderRadius: 980,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  buybox: { marginTop: 32, backgroundColor: colors.pearl, borderRadius: 28, padding: 20, gap: 20 },
  badges: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  badge: { flexDirection: "row", alignItems: "center", gap: 4, paddingHorizontal: 9.5, paddingVertical: 4.5, borderRadius: 980 },
  badgeLime: { backgroundColor: colors.lime },
  optGroup: { gap: 10 },
  opts: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  opt: { minHeight: 44, paddingVertical: 6, paddingHorizontal: 16, borderRadius: 999, flexDirection: "row", alignItems: "center", gap: 8 },
  optOn: { backgroundColor: colors.plum },
  optOff: { backgroundColor: colors.paper, boxShadow: "inset 0px 0px 0px 1px rgba(0,0,0,0.08)" },
  dot: { width: 18, height: 18, borderRadius: 999, boxShadow: "inset 0px 0px 0px 1px rgba(0,0,0,0.16)" },
  dotOn: { boxShadow: "inset 0px 0px 0px 1px rgba(0,0,0,0.16), 0px 0px 0px 2px #FFFFFF" },
  buyRow: { flexDirection: "row", gap: 12 },
  buyBtn: { flex: 1, minHeight: 48, borderRadius: 980, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8 },
  buyWhite: { backgroundColor: colors.paper },
  buyLime: { backgroundColor: colors.lime },
  buyDone: { backgroundColor: colors.success },
  buyOff: { borderWidth: 1, borderColor: colors.line, borderStyle: "dashed" },
  compare: { alignSelf: "flex-start", minHeight: 44, paddingHorizontal: 16, flexDirection: "row", alignItems: "center", gap: 8, borderRadius: 980 },
  hls: { borderTopWidth: 1, borderTopColor: colors.line, paddingTop: 20, gap: 12 },
  hl: { flexDirection: "row", alignItems: "center", gap: 12 },
  overview: { marginTop: 64 },
  ovTitle: { marginTop: 6 },
  ovIntro: { marginTop: 14 },
  ovGrid: { marginTop: 32, flexDirection: "row", flexWrap: "wrap", gap: 12 },
  ovTile: { flex: 1, minHeight: 190, padding: 18, borderRadius: 28, backgroundColor: colors.pearl },
  ovBottom: { marginTop: "auto", paddingTop: 18 },
  specs: { marginTop: 48, backgroundColor: colors.pearl, borderRadius: 28, padding: 24 },
  specsTitle: { marginBottom: 16 },
  group: { marginTop: 24 },
  groupTitle: { borderBottomWidth: 1, borderBottomColor: colors.line, paddingBottom: 8 },
  row: { flexDirection: "row", gap: 16, paddingVertical: 12 },
  rowLine: { borderTopWidth: 1, borderTopColor: colors.line },
  rowK: { width: "35%", minWidth: 110 },
  more: { marginTop: 56 },
  moreTitle: { marginBottom: 20 },
  moreGrid: { flexDirection: "row", flexWrap: "wrap", gap: 16 },
  simCard: { backgroundColor: colors.paper, borderRadius: 22, overflow: "hidden" },
  simBody: { padding: 12 },
  tag: { marginTop: 4, alignSelf: "flex-start", backgroundColor: colors.lime, borderRadius: 7, paddingHorizontal: 6, paddingVertical: 2 },
});
