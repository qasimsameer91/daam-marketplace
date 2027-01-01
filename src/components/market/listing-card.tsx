import { router } from "expo-router";
import { Image } from "@/components/remote-image";
import { Pressable, StyleSheet, View } from "react-native";
import { PressScale } from "@/components/motion/scroll-motion";
import { T } from "@/components/t";
import { useFavourites } from "@/hooks/use-favourites";
import { useI18n } from "@/hooks/use-i18n";
import type { ListingSummary } from "@/lib/api/types";
import { formatPKR } from "@/lib/domain/pricing";
import { colors } from "@/lib/theme";

export function cityLabel(slug: string): string {
  return slug
    .split("-")
    .map((w) => (w ? w[0]!.toUpperCase() + w.slice(1) : w))
    .join(" ");
}
function isNewish(l: ListingSummary) {
  return l.condition === "brand_new" || l.condition === "open_box";
}

/**
 * Marketplace listing card (website `MarketListingCard` + fix-market.css): square photo area
 * with the New/Used tag and the save star, name, storage, price, PTA and battery pills, city and
 * condition. `soft`: the browse/listing pages' grey card with white chips.
 */
export function MarketListingCard({
  l,
  width,
  soft = false,
  browse = false,
}: {
  l: ListingSummary;
  width: number;
  soft?: boolean;
  /** The browse page's card (website `ListingCard`): 4:3 photo, no New/Used tag, grade label. */
  browse?: boolean;
}) {
  const { t } = useI18n();
  const fav = useFavourites();
  const saved = fav.has("listing", l.slugId);
  const approved = l.ptaStatus === "pta_approved";
  const cpid = l.ptaStatus === "cpid_patched";
  const cond = browse
    ? t(`w.Condition.${l.condition}`)
    : isNewish(l)
    ? t("w.DaamHome.condNew")
    : l.condition === "like_new"
      ? t("w.DaamHome.condVeryGood")
      : t("w.DaamHome.condGood");
  return (
    <PressScale
      scaleTo={0.985}
      onPress={() => router.push({ pathname: "/listing/[slugId]", params: { slugId: l.slugId } })}
      accessibilityRole="link"
      accessibilityLabel={`${l.title} ${l.variantLabel}`}
      style={[styles.card, { width, backgroundColor: soft ? colors.pearl : colors.paper }]}
    >
      <View style={[styles.ph, { height: browse ? (width * 3) / 4 : width }]}>
        {l.image ? (
          <Image source={l.image} style={StyleSheet.absoluteFill} contentFit="cover" transition={200} />
        ) : (
          <>
            <View style={styles.mark}>
              <T s={22} lh={28} c="grey">
                ⌁
              </T>
            </View>
            <T s={12} lh={16} w={600} ls={0.3} c="grey">
              {t("w.DaamHome.sellerPhoto")}
            </T>
          </>
        )}
        {browse ? null : (
          <View style={styles.tag}>
            <T s={11} lh={14.85} w={600}>
              {isNewish(l) ? t("w.DaamHome.badgeNew") : t("w.DaamHome.badgeUsed")}
            </T>
          </View>
        )}
        <Pressable
          onPress={() =>
            fav.toggle({ kind: "listing", id: l.slugId, name: l.title, pricePkr: l.pricePkr, image: l.image })
          }
          accessibilityRole="button"
          accessibilityState={{ selected: saved }}
          accessibilityLabel={saved ? t("w.ListingCard.removeFavorite") : t("w.ListingCard.addFavorite")}
          style={[styles.save, saved && styles.saveOn]}
          hitSlop={6}
        >
          <T s={16} lh={20} c={saved ? "plum" : "ink"}>
            {saved ? "★" : "☆"}
          </T>
        </Pressable>
      </View>
      <View style={styles.body}>
        <T s={browse ? 20 : 19} lh={28} w={700} ls={-0.4}>
          {l.title}
        </T>
        <T s={13} lh={19.5} w={600} c="slate" style={styles.mt2}>
          {browse ? l.variantLabel : l.variantLabel.replace(/^(\d+)GB$/, "$1 GB")}
        </T>
        <T s={17} lh={25.5} w={600} ls={-0.17} style={browse ? styles.mt11 : styles.mt12}>
          {formatPKR(l.pricePkr)}
        </T>
        <View style={styles.pills}>
          <View style={[styles.pill, { backgroundColor: approved ? colors.success : colors.danger }]}>
            <T s={11} lh={14.85} w={600}>
              {approved ? t("w.DaamHome.ptaApproved") : cpid ? t("pta.status.cpid_patched") : t("w.DaamHome.nonPta")}
            </T>
          </View>
          <View style={[styles.pill, { backgroundColor: soft ? colors.paper : colors.pearl }]}>
            <T s={11} lh={14.85} w={600}>
              🔋 {`${l.batteryHealth ?? 100}%`}
            </T>
          </View>
        </View>
        <View style={styles.meta}>
          <T s={12.5} lh={18.75} w={600} c="slate" style={styles.metaCell} numberOfLines={browse ? 1 : undefined}>
            ◉ {cityLabel(l.city)}
          </T>
          <T s={12.5} lh={18.75} w={600} c="slate" style={styles.sep}>
            |
          </T>
          <T s={12.5} lh={18.75} w={600} c="slate" style={styles.metaCell}>
            {cond}
          </T>
        </View>
      </View>
    </PressScale>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 20, overflow: "hidden" },
  ph: {
    backgroundColor: "#FBFBFD",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    overflow: "hidden",
  },
  mark: { width: 48, height: 48, borderRadius: 999, backgroundColor: "#F0F0F3", alignItems: "center", justifyContent: "center" },
  tag: {
    position: "absolute",
    top: 10,
    start: 10,
    backgroundColor: "rgba(255,255,255,0.86)",
    borderRadius: 980,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  save: {
    position: "absolute",
    top: 10,
    end: 10,
    width: 34,
    height: 34,
    borderRadius: 980,
    backgroundColor: "rgba(255,255,255,0.86)",
    alignItems: "center",
    justifyContent: "center",
  },
  saveOn: { backgroundColor: colors.lime },
  body: { paddingHorizontal: 15, paddingTop: 14, paddingBottom: 16 },
  mt2: { marginTop: 2 },
  mt11: { marginTop: 11 },
  mt12: { marginTop: 12 },
  pills: { marginTop: 10, flexDirection: "row", flexWrap: "wrap", gap: 6 },
  pill: { borderRadius: 980, paddingHorizontal: 10, paddingVertical: 3 },
  meta: {
    marginTop: 11,
    paddingTop: 11,
    borderTopWidth: 1,
    borderTopColor: colors.mist,
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },
  metaCell: { flexShrink: 1 },
  sep: { opacity: 0.4 },
});
