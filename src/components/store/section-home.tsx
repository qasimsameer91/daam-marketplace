import { useQuery } from "@tanstack/react-query";
import { router } from "expo-router";
import { Image } from "@/components/remote-image";
import {
  Briefcase,
  ChevronDown,
  ChevronRight,
  Cpu,
  Gamepad2,
  Gpu,
  Grid2x2,
  HardDrive,
  Laptop,
  MemoryStick,
  Monitor,
  CircuitBoard,
  PlugZap,
  ShoppingCart,
  SlidersHorizontal,
  Sparkles,
  Tag,
  Wrench,
  type LucideIcon,
} from "lucide-react-native";
import { useMemo, useState } from "react";
import { Modal, Pressable, StyleSheet, View, useWindowDimensions } from "react-native";
import { PressScale, ScrollIn, StoreIn } from "@/components/motion/scroll-motion";
import { ScreenScroll } from "@/components/screen-scroll";
import { StoreFooter } from "@/components/shell/store-footer";
import { StoreHeader } from "@/components/shell/store-header";
import { CutoutPhoto } from "@/components/store/catalog";
import { ApHead, H2, HeadIcon } from "@/components/store/home-sections";
import { T } from "@/components/t";
import { useCart } from "@/hooks/use-cart";
import { useI18n } from "@/hooks/use-i18n";
import { useOpenWeb } from "@/hooks/use-open-web";
import { api } from "@/lib/api/client";
import type { LaptopSummary, PartCategory, PcPartSummary, SectionSort } from "@/lib/api/types";
import { formatPKR, formatPKRShort } from "@/lib/domain/pricing";
import { colors, WRAP } from "@/lib/theme";

type Kind = "laptops" | "pc";
type Item = (LaptopSummary | PcPartSummary) & { category?: PartCategory };

const PART_ICON: Record<PartCategory, LucideIcon> = {
  gpu: Gpu,
  cpu: Cpu,
  ram: MemoryStick,
  ssd: HardDrive,
  motherboard: CircuitBoard,
  psu: PlugZap,
  monitor: Monitor,
};
const LAKH_BANDS = [
  { id: "u15", max: 150_000 },
  { id: "15-25", min: 150_000, max: 250_000 },
  { id: "25-40", min: 250_000, max: 400_000 },
  { id: "40p", min: 400_000 },
] as const;

function text(i: Item) {
  return `${i.name} ${i.keySpecs.join(" ")}`;
}
function ramGb(i: Item): number {
  const m = text(i).match(/(\d{1,3})\s?GB\s?(?:RAM|DDR|LPDDR)/i) ?? text(i).match(/\b(8|12|16|24|32|64)GB\b/);
  return m ? Number(m[1]) : 0;
}

/** Short label for the model row ("RTX 5090", "HP OmniBook X Flip"). */
function shortLabel(i: Item, kind: Kind): string {
  if (kind === "pc") {
    const m = i.name.match(/\b(RTX|GTX|RX|Arc)\s?[A-Z]?\d{3,4}\s?(Ti|XT|XTX|X|Super)?\b/i);
    if (m) return m[0].replace(/\s+/g, " ");
    return i.name.split(" ").slice(0, 2).join(" ");
  }
  const brandName = "brandName" in i ? i.brandName : i.brand;
  return i.series ? `${brandName} ${i.series}` : i.name.split(" ").slice(0, 3).join(" ");
}

/**
 * Laptops (/store/laptops) and PC parts (/store/pc) homes, as on the website: title and model
 * row, hero with facts, brands or part types, "Find yours." doors and every item in the store.
 */
export function SectionHome({ kind }: { kind: Kind }) {
  const { t } = useI18n();
  const openWeb = useOpenWeb();
  const { width } = useWindowDimensions();
  const ns = kind === "laptops" ? "w.LaptopsHome" : "w.PcHome";
  const all = useQuery({
    queryKey: ["section-all", kind],
    queryFn: async (): Promise<Item[]> =>
      kind === "laptops"
        ? (await api.laptops({ pageSize: 100 })).items
        : (await api.pcParts({ pageSize: 100 })).items,
  });
  const brands = useQuery({ queryKey: ["brands"], queryFn: () => api.brands() });
  const items = useMemo(() => all.data ?? [], [all.data]);
  const inStock = items.filter((i) => i.available);
  const minPrice = inStock.reduce((m, i) => (i.pricePkr > 0 && i.pricePkr < m ? i.pricePkr : m), Number.POSITIVE_INFINITY);
  const [cat, setCat] = useState<PartCategory | null>(kind === "pc" ? "gpu" : null);
  const [sort, setSort] = useState<SectionSort>("default");
  const [band, setBand] = useState<string | null>(null);
  const [shown, setShown] = useState(24);
  const [sortOpen, setSortOpen] = useState(false);

  const featured = inStock.filter((i) => i.image).slice(0, 5);
  const headItems = [
    ...featured.map((i) => ({
      key: i.slug,
      label: shortLabel(i, kind),
      art: (
        <View style={styles.modelImg}>
          <Image source={i.image} style={styles.fill} contentFit="contain" />
        </View>
      ),
      go: () => router.push({ pathname: kind === "laptops" ? "/laptop/[slug]" : "/part/[slug]", params: { slug: i.slug } }),
    })),
    ...(kind === "laptops"
      ? [
          { key: "all", label: t(`${ns}.allLaptops`), art: <HeadIcon Icon={Grid2x2} />, go: () => setBand(null) },
          { key: "finder", label: t(`${ns}.finder`), art: <HeadIcon Icon={Sparkles} />, go: () => openWeb("/store/laptops/finder") },
        ]
      : [
          { key: "all", label: t(`${ns}.allParts`), art: <HeadIcon Icon={Grid2x2} />, go: () => setCat(null) },
          { key: "build", label: t(`${ns}.buildPc`), art: <HeadIcon Icon={Wrench} />, go: () => openWeb("/store/pc/build") },
        ]),
  ];

  const doors: { key: string; Icon: LucideIcon; title: string; sub: string; count: number; go: () => void }[] =
    kind === "laptops"
      ? [
          {
            key: "top",
            Icon: Sparkles,
            title: t(`${ns}.doors.top.title`),
            sub: t(`${ns}.doors.top.sub`, { price: formatPKRShort(400_000) }).replace(/<\/?mono>/g, ""),
            count: inStock.filter((i) => ramGb(i) >= 16 && i.pricePkr < 400_000).length,
            go: () => setSort("default"),
          },
          {
            key: "low",
            Icon: Tag,
            title: t(`${ns}.doors.low.title`),
            sub: t(`${ns}.doors.low.sub`),
            count: inStock.length,
            go: () => setSort("low"),
          },
          {
            key: "gaming",
            Icon: Gamepad2,
            title: t(`${ns}.doors.gaming.title`),
            sub: t(`${ns}.doors.gaming.sub`),
            count: inStock.filter((i) => /\b(RTX|GTX|Radeon RX|Arc A)\b/i.test(text(i))).length,
            go: () => setSort("default"),
          },
          {
            key: "office",
            Icon: Briefcase,
            title: t(`${ns}.doors.office.title`),
            sub: t(`${ns}.doors.office.sub`),
            count: inStock.filter((i) => /(Core i5|Core Ultra 5|Ryzen 5)\b/i.test(text(i))).length,
            go: () => setSort("default"),
          },
        ]
      : (
          [
            ["gpu1080", "gpu", (i: Item) => /\b8\s?GB\b/i.test(text(i))],
            ["gpu4k", "gpu", (i: Item) => /\b(16|20|24|32)\s?GB\b/i.test(text(i))],
            ["ddr5", "ram", (i: Item) => /DDR5/i.test(text(i))],
            ["nvme", "ssd", (i: Item) => /NVMe|M\.2/i.test(text(i))],
            ["monitorFast", "monitor", (i: Item) => /\b(2\d\d|3\d\d|5\d\d)\s?Hz/i.test(text(i))],
            ["gpuBudget", "gpu", (i: Item) => i.pricePkr < 100_000],
          ] as const
        ).map(([id, c, test]) => ({
          key: id,
          Icon: PART_ICON[c],
          title: t(`${ns}.find.${id}.title`),
          sub: t(`${ns}.find.${id}.sub`),
          count: inStock.filter((i) => i.category === c && test(i)).length,
          go: () => setCat(c),
        }));

  const list = useMemo(() => {
    const b = LAKH_BANDS.find((x) => x.id === band);
    let out = items.filter(
      (i) =>
        (kind === "laptops" || !cat || i.category === cat) &&
        (!b || ((!("min" in b) || i.pricePkr >= b.min!) && (!("max" in b) || i.pricePkr < b.max!))),
    );
    out = [...out].sort((a, z) =>
      sort === "low" ? a.pricePkr - z.pricePkr : sort === "high" ? z.pricePkr - a.pricePkr : Number(z.available) - Number(a.available),
    );
    return out;
  }, [items, kind, cat, band, sort]);
  const cardW = (width - 2 * WRAP - 16) / 2;
  const sorts: { v: SectionSort; label: string }[] = [
    { v: "default", label: t("w.SectionFilters.sortDefault") },
    { v: "low", label: t("w.DaamStore.priceLow") },
    { v: "high", label: t("w.DaamStore.priceHigh") },
  ];
  const catTitle = kind === "pc" && cat ? t(`w.StorePc.cats.${cat}`) : kind === "laptops" ? t("w.StoreLaptops.title") : t("w.StorePc.title");

  return (
    <ScreenScroll header={<StoreHeader />}>
      <ApHead title={kind === "laptops" ? t("w.StoreLaptops.title") : t("w.StorePc.title")} items={headItems} />

      {/* hero */}
      <View style={styles.hero}>
        <H2>
          {t(`${ns}.heroA`)}{" "}
          <T s={32} lh={34.24} w={600} ls={-0.64} c="grey" h>
            {t(`${ns}.heroB`)}
          </T>
        </H2>
        {kind === "laptops" ? (
          <T s={17} lh={22.61} ls={-0.255} style={styles.lead}>
            {t(`${ns}.heroSub`)}
          </T>
        ) : null}
        <View style={styles.ctas}>
          <PressScale onPress={() => setBand(null)} accessibilityRole="button" style={[styles.btn, styles.btnPlum]}>
            <T s={17} lh={25.5} ls={-0.34} c="paper">
              {t(`${ns}.ctaShop`)}
            </T>
          </PressScale>
          <PressScale
            onPress={() => openWeb(kind === "laptops" ? "/store/laptops/finder" : "/store/pc/build")}
            accessibilityRole="link"
            style={styles.btn}
          >
            <T s={17} lh={25.5} ls={-0.34} c="plum">
              {kind === "laptops" ? t(`${ns}.ctaFind`) : t(`${ns}.ctaBuild`)}
            </T>
          </PressScale>
        </View>
        {kind === "laptops" ? (
          <View style={styles.facts}>
            <View style={styles.fact}>
              <T s={14} lh={21} c="slate">
                {t(`${ns}.factInStock`, { count: inStock.length })}
              </T>
            </View>
            <View style={styles.fact}>
              <T s={14} lh={21} c="slate">
                {t(`${ns}.factBrands`, { count: brands.data?.laptops.length ?? 0 })}
              </T>
            </View>
            {Number.isFinite(minPrice) ? (
              <View style={styles.fact}>
                <T s={14} lh={21} c="slate">
                  {t(`${ns}.factFrom`, { price: formatPKRShort(minPrice) }).replace(/<\/?mono>/g, "")}
                </T>
              </View>
            ) : null}
          </View>
        ) : (
          <View style={styles.partIcons}>
            {(["gpu", "cpu", "ram"] as const).map((c) => {
              const Icon = PART_ICON[c];
              return (
                <Pressable key={c} onPress={() => setCat(c)} style={styles.partIcon} accessibilityLabel={t(`w.StorePc.cats.${c}`)}>
                  <Icon size={24} color={colors.ink} strokeWidth={1.6} />
                </Pressable>
              );
            })}
          </View>
        )}
      </View>

      {/* brands / part types */}
      <View style={styles.band}>
        <H2>{kind === "laptops" ? t(`${ns}.brandsTitle`) : t(`${ns}.shopByTitle`)}</H2>
        <View style={styles.grid3}>
          {kind === "laptops"
            ? (brands.data?.laptops ?? []).map((b) => (
                <PressScale key={b.slug} scaleTo={0.98} onPress={() => setBand(null)} style={[styles.textTile, { width: (width - 2 * WRAP - 20) / 3 }]}>
                  <T s={20} lh={28} w={600} ls={-0.4} align="center">
                    {b.name}
                  </T>
                  <T s={13} lh={19.5} c="slate" align="center">
                    {t(`${ns}.brandCount`, { count: b.count })}
                  </T>
                </PressScale>
              ))
            : (brands.data?.pcPartCategories ?? []).map((c) => {
                const Icon = PART_ICON[c.id];
                return (
                  <PressScale key={c.id} scaleTo={0.98} onPress={() => setCat(c.id)} style={[styles.partTile, { width: (width - 2 * WRAP - 20) / 3 }]}>
                    <View style={styles.partBox}>
                      <Icon size={36} color={colors.plum} strokeWidth={1.5} />
                    </View>
                    <T s={13} lh={19.5} w={500} align="center" numberOfLines={1} style={styles.mt14}>
                      {t(`w.StorePc.cats.${c.id}`)}
                    </T>
                    <T s={12} lh={18} c="slate" align="center">
                      {t("w.PcHome.inStock", { count: c.count })}
                    </T>
                  </PressScale>
                );
              })}
        </View>
      </View>

      {/* doors */}
      <View style={styles.tilesSec}>
        <H2>{t(`${ns}.findTitle`)}</H2>
        <View style={styles.doors}>
          {doors.map((d) => (
            <PressScale key={d.key} scaleTo={0.985} onPress={d.go} accessibilityRole="button" style={[styles.door, kind === "pc" && styles.doorRow]}>
              <View style={styles.doorIcon}>
                <d.Icon size={22} color={colors.plum} strokeWidth={1.8} />
              </View>
              <View style={styles.flex1}>
                <T s={kind === "pc" ? 17 : 22} lh={kind === "pc" ? 22 : 28} w={600} ls={-0.44}>
                  {d.title}
                </T>
                <T s={15} lh={21} c="slate" style={styles.mt6}>
                  {d.sub}
                </T>
                <View style={styles.doorFoot}>
                  <T s={13} lh={19.5} c="slate">
                    {kind === "laptops" ? t(`${ns}.doorCount`, { count: d.count }) : t("w.PcHome.inStock", { count: d.count })}
                  </T>
                  <View style={styles.shop}>
                    <T s={15} lh={22} c="plum">
                      {t(`${ns}.shop`)}
                    </T>
                    <ChevronRight size={14} color={colors.plum} strokeWidth={2} />
                  </View>
                </View>
              </View>
            </PressScale>
          ))}
        </View>
      </View>

      {/* every item */}
      <View style={styles.catalog}>
        <H2>{t(`${ns}.allTitle`)}</H2>
        <T s={17} lh={25.5} ls={-0.352} c="slate" style={styles.mt24}>
          {kind === "laptops" ? t("w.StoreLaptops.inStockCount", { count: inStock.length }) : t("w.PcHome.inStock", { count: inStock.length })}
        </T>
        {kind === "pc" ? (
          <View style={styles.cats}>
            {(brands.data?.pcPartCategories ?? []).map((c) => {
              const on = cat === c.id;
              const Icon = PART_ICON[c.id];
              return (
                <PressScale key={c.id} onPress={() => setCat(on ? null : c.id)} style={[styles.catChip, on && styles.catOn]}>
                  <Icon size={16} color={on ? colors.paper : colors.ink} strokeWidth={1.8} />
                  <T s={15} lh={22} w={500} c={on ? "paper" : "ink"}>
                    {t(`w.StorePc.cats.${c.id}`)}
                  </T>
                  <T s={12} lh={16} c={on ? "paper" : "slate"}>
                    {String(c.count)}
                  </T>
                </PressScale>
              );
            })}
          </View>
        ) : null}
        <View style={styles.sortRow}>
          <T s={13} lh={19.5} w={600}>
            {t("w.DaamStore.sortLabel")}:
          </T>
          <Pressable onPress={() => setSortOpen(true)} style={styles.select} accessibilityRole="button">
            <T s={13} lh={16} w={600} numberOfLines={1} style={styles.flex1}>
              {sorts.find((s) => s.v === sort)?.label}
            </T>
            <ChevronDown size={16} color={colors.ink} strokeWidth={2.4} />
          </Pressable>
        </View>
        <View style={styles.pills}>
          <PressScale onPress={() => setBand(null)} style={styles.pill}>
            <SlidersHorizontal size={15} color={colors.ink} strokeWidth={2} />
            <T s={13} lh={13} w={500}>
              {t("w.DaamStore.filtersTitle")}
            </T>
          </PressScale>
          {LAKH_BANDS.map((b) => (
            <PressScale key={b.id} onPress={() => setBand(band === b.id ? null : b.id)} style={[styles.pill, band === b.id && styles.pillOn]}>
              <T s={13} lh={13} w={500}>
                {"min" in b && "max" in b
                  ? `${formatPKRShort(b.min)} – ${formatPKRShort(b.max)}`
                  : "max" in b
                    ? `< ${formatPKRShort(b.max)}`
                    : `${formatPKRShort(b.min)}+`}
              </T>
            </PressScale>
          ))}
        </View>
        <T s={22} lh={33} w={600} ls={-0.44} h style={styles.gridTitle}>
          {catTitle}{" "}
          <T s={22} lh={33} w={600} ls={-0.44} c="slate">
            ({t("w.DaamStore.itemsCount", { count: list.length })})
          </T>
        </T>
        <View style={styles.grid}>
          {list.slice(0, shown).map((i, n) =>
            n < 8 ? (
              <StoreIn key={i.slug} index={n} style={styles.cell}>
                <SectionCard i={i} kind={kind} width={cardW} />
              </StoreIn>
            ) : (
              <ScrollIn key={i.slug} col={n % 4} style={styles.cell}>
                <SectionCard i={i} kind={kind} width={cardW} />
              </ScrollIn>
            ),
          )}
        </View>
        {shown < list.length ? (
          <View style={styles.moreRow}>
            <PressScale onPress={() => setShown((s) => s + 24)} style={styles.more}>
              <T s={16} lh={24} w={700}>
                {t("w.DaamStore.loadMore")}
              </T>
            </PressScale>
          </View>
        ) : null}
      </View>
      <StoreFooter />
      <Modal visible={sortOpen} transparent animationType="fade" onRequestClose={() => setSortOpen(false)}>
        <Pressable style={styles.scrim} onPress={() => setSortOpen(false)}>
          <View style={styles.sheet}>
            {sorts.map((s) => (
              <Pressable
                key={s.v}
                onPress={() => {
                  setSort(s.v);
                  setSortOpen(false);
                }}
                style={styles.option}
              >
                <T s={15} lh={22} w={s.v === sort ? 600 : 400}>
                  {s.label}
                </T>
              </Pressable>
            ))}
          </View>
        </Pressable>
      </Modal>
    </ScreenScroll>
  );
}

function SectionCard({ i, kind, width }: { i: Item; kind: Kind; width: number }) {
  const { t } = useI18n();
  const cart = useCart();
  const openWeb = useOpenWeb();
  const inCart = cart.has(i.slug);
  const open = () => router.push({ pathname: kind === "laptops" ? "/laptop/[slug]" : "/part/[slug]", params: { slug: i.slug } });
  return (
    <View style={[styles.card, { width }]}>
      <Pressable onPress={open} style={{ height: (width * 3) / 4 }}>
        <CutoutPhoto uri={i.image} padding={0.08 * width} />
      </Pressable>
      <View style={styles.cardBody}>
        <Pressable onPress={open}>
          <T s={16} lh={20} w={700} ls={-0.3}>
            {i.name}
          </T>
        </Pressable>
        <T s={12} lh={16.5} c="grey" numberOfLines={1} style={styles.mt4}>
          {i.keySpecs.join(" · ")}
        </T>
        <T s={17} lh={25.5} w={500} style={styles.mt9}>
          {i.pricePkr > 0 ? formatPKR(i.pricePkr) : t("w.DaamStore.priceSoon")}
        </T>
        <View style={styles.actions}>
          {i.available ? (
            <>
              <PressScale
                onPress={() => cart.add({ id: i.slug, name: i.name, pricePkr: i.pricePkr, image: i.image, webPath: i.webPath })}
                disabled={inCart}
                style={[styles.action, inCart ? styles.done : styles.plumBg]}
              >
                <ShoppingCart size={14} color={inCart ? colors.ink : colors.paper} strokeWidth={2} />
                <T s={12.5} lh={18.75} w={500} c={inCart ? "ink" : "paper"}>
                  {inCart ? t("w.DaamStore.inCart") : t("w.DaamStore.addToCart")}
                </T>
              </PressScale>
              <PressScale onPress={() => openWeb(i.webPath)} style={[styles.action, styles.limeBg]}>
                <T s={12.5} lh={18.75} w={500}>
                  {t("w.DaamStore.buyNow")}
                </T>
              </PressScale>
            </>
          ) : (
            <View style={[styles.action, styles.off]}>
              <T s={12.5} lh={18.75} w={600} c="slate">
                {kind === "laptops" ? t("w.StoreLaptops.outOfStock") : t("w.StorePc.outOfStock")}
              </T>
            </View>
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { width: "100%", height: "100%" },
  flex1: { flex: 1 },
  mt4: { marginTop: 4 },
  mt6: { marginTop: 6 },
  mt9: { marginTop: 9 },
  mt10: { marginTop: 10 },
  mt14: { marginTop: 14 },
  mt24: { marginTop: 24 },
  modelImg: { width: 64, height: 64 },
  hero: { marginTop: 28, backgroundColor: colors.pearl, paddingHorizontal: 24, paddingTop: 32, paddingBottom: 30 },
  lead: { marginTop: 14 },
  ctas: { marginTop: 28, flexDirection: "row", flexWrap: "wrap", gap: 12 },
  btn: { borderRadius: 980, borderWidth: 1, borderColor: colors.plum, paddingVertical: 12, paddingHorizontal: 22 },
  btnPlum: { backgroundColor: colors.plum },
  facts: { marginTop: 28, flexDirection: "row", flexWrap: "wrap", gap: 8 },
  fact: { backgroundColor: colors.paper, borderRadius: 980, paddingHorizontal: 14, paddingVertical: 7 },
  partIcons: { marginTop: 20, flexDirection: "row", justifyContent: "center", gap: 12 },
  partIcon: { width: 56, height: 56, borderRadius: 18, backgroundColor: colors.paper, alignItems: "center", justifyContent: "center" },
  band: { marginTop: 64, backgroundColor: colors.pearl, paddingVertical: 64, paddingHorizontal: WRAP },
  grid3: { marginTop: 36, flexDirection: "row", flexWrap: "wrap", gap: 10 },
  textTile: { backgroundColor: colors.paper, borderRadius: 18, paddingVertical: 14, alignItems: "center" },
  partTile: { backgroundColor: colors.paper, borderRadius: 18, padding: 6, paddingBottom: 12, alignItems: "center" },
  partBox: { alignSelf: "stretch", aspectRatio: 1, borderRadius: 18, backgroundColor: colors.pearl, alignItems: "center", justifyContent: "center" },
  tilesSec: { paddingTop: 80, paddingHorizontal: WRAP, paddingBottom: 60 },
  doors: { marginTop: 36, gap: 14 },
  door: { backgroundColor: colors.pearl, borderRadius: 28, padding: 24, gap: 18 },
  doorRow: { flexDirection: "row", gap: 16, padding: 18 },
  doorIcon: { width: 52, height: 52, borderRadius: 14, backgroundColor: colors.paper, alignItems: "center", justifyContent: "center" },
  doorFoot: { marginTop: 18, flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  shop: { flexDirection: "row", alignItems: "center", gap: 2 },
  catalog: { marginTop: 64, backgroundColor: colors.pearl, paddingTop: 64, paddingBottom: 90, paddingHorizontal: WRAP },
  cats: { marginTop: 20, flexDirection: "row", flexWrap: "wrap", gap: 8 },
  catChip: { flexDirection: "row", alignItems: "center", gap: 8, minHeight: 44, paddingHorizontal: 16, borderRadius: 980, backgroundColor: colors.paper },
  catOn: { backgroundColor: colors.plum },
  sortRow: { marginTop: 16, flexDirection: "row", justifyContent: "flex-end", alignItems: "center", gap: 8 },
  select: { width: 146, height: 44, borderRadius: 12, backgroundColor: colors.paper, paddingStart: 16, paddingEnd: 6, flexDirection: "row", alignItems: "center" },
  pills: { marginTop: 20, flexDirection: "row", flexWrap: "wrap", gap: 8 },
  pill: { height: 42, borderRadius: 999, backgroundColor: colors.pill, paddingHorizontal: 15, flexDirection: "row", alignItems: "center", gap: 6 },
  pillOn: { backgroundColor: colors.lime },
  gridTitle: { marginTop: 32, marginBottom: 16 },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 16 },
  cell: { flexDirection: "row" },
  card: { backgroundColor: colors.paper, borderRadius: 22, overflow: "hidden", flex: 1 },
  cardBody: { flex: 1, paddingHorizontal: 13, paddingTop: 12, paddingBottom: 13 },
  actions: { marginTop: "auto", paddingTop: 19, gap: 6 },
  action: { minHeight: 40, borderRadius: 980, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 4 },
  plumBg: { backgroundColor: colors.plum },
  limeBg: { backgroundColor: colors.lime },
  done: { backgroundColor: colors.success },
  off: { borderWidth: 1, borderColor: colors.line, borderStyle: "dashed" },
  moreRow: { marginTop: 32, alignItems: "center" },
  more: { backgroundColor: colors.paper, borderWidth: 1, borderColor: colors.line, borderRadius: 980, paddingVertical: 12, paddingHorizontal: 24 },
  scrim: { flex: 1, backgroundColor: colors.scrim, justifyContent: "flex-end" },
  sheet: { backgroundColor: colors.paper, borderTopLeftRadius: 22, borderTopRightRadius: 22, paddingVertical: 12, paddingBottom: 32 },
  option: { minHeight: 52, paddingHorizontal: 22, justifyContent: "center" },
});
