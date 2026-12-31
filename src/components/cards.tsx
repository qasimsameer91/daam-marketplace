import { StyleSheet, View } from "react-native";
import { useI18n } from "@/hooks/use-i18n";
import type {
  LaptopSummary,
  ListingSummary,
  PcPartSummary,
  StorePhoneSummary,
} from "@/lib/api/types";
import { formatPKR, isPriceKnown } from "@/lib/domain/pricing";
import { batteryTone } from "@/lib/domain/pta";
import { colors, fonts, radius, space } from "@/lib/theme";
import { FavouriteButton } from "./favourite-button";
import { PriceTag } from "./price-text";
import { ProductImage } from "./product-image";
import { PtaBadges } from "./pta-badges";
import { StatusBadge } from "./status-badge";
import { Txt } from "./txt";
import { PressableLink } from "./pressable-link";

function CardShell({
  href,
  label,
  children,
  dim,
}: {
  href: string;
  label: string;
  children: React.ReactNode;
  dim?: boolean;
}) {
  return (
    <PressableLink
      href={href as never}
      accessibilityRole="link"
      accessibilityLabel={label}
      style={[styles.card, dim && styles.dim]}
      pressedStyle={styles.pressed}
    >
      {children}
    </PressableLink>
  );
}

function priceLabel(t: (k: string) => string, amount: number) {
  return isPriceKnown(amount) ? formatPKR(amount) : t("store.priceSoon");
}

export function StorePhoneCard({ phone }: { phone: StorePhoneSummary }) {
  const { t } = useI18n();
  const specs = [phone.specs.storage, phone.specs.screen, phone.specs.battery]
    .filter(Boolean)
    .join(" · ");
  return (
    <CardShell
      href={`/phone/${phone.slugId}`}
      label={t("a11y.openItem", { name: phone.name, price: priceLabel(t, phone.pricePkr) })}
      dim={!phone.available && !phone.comingSoon}
    >
      <View>
        <ProductImage uri={phone.image} label={phone.name} cutout={phone.imageIsCutout} />
        <View style={styles.fav}>
          <FavouriteButton
            item={{
              kind: "phone",
              id: phone.slugId,
              name: phone.name,
              pricePkr: phone.pricePkr,
              image: phone.image,
            }}
          />
        </View>
      </View>
      <Txt variant="bodyBold" numberOfLines={2} style={styles.name}>
        {phone.name}
      </Txt>
      {specs ? (
        <Txt variant="caption" color="slate" numberOfLines={1} style={styles.mono}>
          {specs}
        </Txt>
      ) : null}
      <PriceTag amount={phone.pricePkr} />
      {phone.comingSoon ? (
        <StatusBadge tone="info" icon="clock-outline" label={t("store.comingSoon")} compact />
      ) : !phone.available ? (
        <StatusBadge
          tone="neutral"
          icon="close-circle-outline"
          label={t("store.unavailable")}
          compact
        />
      ) : phone.fiveG ? (
        <StatusBadge tone="neutral" icon="signal-cellular-3" label={t("store.fiveG")} compact />
      ) : null}
    </CardShell>
  );
}

export function ListingCard({ listing }: { listing: ListingSummary }) {
  const { t } = useI18n();
  return (
    <CardShell
      href={`/listing/${listing.slugId}`}
      label={t("a11y.openItem", { name: listing.title, price: formatPKR(listing.pricePkr) })}
    >
      <View>
        <ProductImage uri={listing.image} label={listing.title} height={120} />
        <View style={styles.fav}>
          <FavouriteButton
            item={{
              kind: "listing",
              id: listing.slugId,
              name: listing.title,
              pricePkr: listing.pricePkr,
              image: listing.image,
            }}
          />
        </View>
      </View>
      <Txt variant="bodyBold" numberOfLines={1} style={styles.name}>
        {listing.title}
      </Txt>
      <View style={styles.row}>
        <Txt variant="caption" color="slate" numberOfLines={1} style={styles.mono}>
          {listing.variantLabel}
        </Txt>
        <Txt variant="caption" color="slate" numberOfLines={1}>
          · {t(`condition.${listing.condition}`)}
        </Txt>
      </View>
      <PriceTag amount={listing.pricePkr} />
      <PtaBadges status={listing.ptaStatus} lock={listing.networkLock} compact showLock={false} />
      {listing.batteryHealth !== null ? (
        <StatusBadge
          tone={batteryTone(listing.batteryHealth)}
          icon="battery-heart-variant"
          label={`${t("detail.battery")} ${listing.batteryHealth}%`}
          compact
        />
      ) : null}
      <Txt variant="caption" color="slate" numberOfLines={1}>
        {t(`cities.${listing.city}`)}
      </Txt>
    </CardShell>
  );
}

export function SectionItemCard({
  item,
  kind,
}: {
  item: LaptopSummary | PcPartSummary;
  kind: "laptop" | "part";
}) {
  const { t } = useI18n();
  return (
    <CardShell
      href={`/${kind}/${item.slug}`}
      label={t("a11y.openItem", { name: item.name, price: priceLabel(t, item.pricePkr) })}
      dim={!item.available}
    >
      <View>
        <ProductImage uri={item.image} label={item.name} />
        <View style={styles.fav}>
          <FavouriteButton
            item={{
              kind,
              id: item.slug,
              name: item.name,
              pricePkr: item.pricePkr,
              image: item.image,
            }}
          />
        </View>
      </View>
      <Txt variant="bodyBold" numberOfLines={2} style={styles.name}>
        {item.name}
      </Txt>
      {item.keySpecs.length > 0 ? (
        <Txt variant="caption" color="slate" numberOfLines={2} style={styles.mono}>
          {item.keySpecs.slice(0, 2).join(" · ")}
        </Txt>
      ) : null}
      <PriceTag amount={item.pricePkr} />
      {!item.available ? (
        <StatusBadge
          tone="neutral"
          icon="close-circle-outline"
          label={t("store.unavailable")}
          compact
        />
      ) : null}
    </CardShell>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    gap: 6,
    padding: space.sm,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.mist,
    backgroundColor: colors.paper,
  },
  dim: { opacity: 0.6 },
  pressed: { transform: [{ scale: 0.985 }] },
  fav: { position: "absolute", top: 0, end: 0 },
  name: { minHeight: 21 },
  mono: { fontFamily: fonts.mono },
  row: { flexDirection: "row", gap: 6, alignItems: "center" },
});
