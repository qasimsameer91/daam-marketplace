import { useState } from "react";
import { Modal, Pressable, ScrollView, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useI18n } from "@/hooks/use-i18n";
import { formatPKR } from "@/lib/domain/pricing";
import { PRICE_BANDS, type PriceBandId } from "@/lib/domain/price-bands";
import { PTA_STATUSES } from "@/lib/domain/pta";
import { colors, radius, space, TAP } from "@/lib/theme";
import { Button } from "./button";
import { Chip } from "./chip";
import { Icon } from "./icon";
import { Txt } from "./txt";

export interface FilterState {
  brand: string | null;
  band: PriceBandId | null;
  sort: string;
  condition: string | null;
  pta: string | null;
  inStock: boolean;
}

export const EMPTY_FILTERS: FilterState = {
  brand: null,
  band: null,
  sort: "",
  condition: null,
  pta: null,
  inStock: false,
};

export function activeCount(f: FilterState): number {
  return [f.brand, f.band, f.condition, f.pta].filter(Boolean).length + (f.inStock ? 1 : 0);
}

export function bandLabel(
  t: (k: string, v?: Record<string, string>) => string,
  id: PriceBandId,
): string {
  const b = PRICE_BANDS.find((x) => x.id === id)!;
  if (b.min === undefined && b.max !== undefined)
    return t("filters.under", { price: formatPKR(b.max) });
  if (b.max === undefined && b.min !== undefined)
    return t("filters.above", { price: formatPKR(b.min) });
  return t("filters.between", { min: formatPKR(b.min!), max: formatPKR(b.max!) });
}

const MARKET_CONDITIONS = [
  "brand_new",
  "open_box",
  "like_new",
  "grade_9",
  "grade_8",
  "grade_7",
  "used",
  "refurbished",
];

interface Props {
  visible: boolean;
  value: FilterState;
  onClose: () => void;
  onApply: (next: FilterState) => void;
  sorts: readonly string[];
  brands?: { slug: string; name: string }[];
  showCondition?: boolean;
  showPta?: boolean;
  showInStock?: boolean;
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={styles.group}>
      <Txt variant="heading" accessibilityRole="header">
        {title}
      </Txt>
      <View style={styles.chips}>{children}</View>
    </View>
  );
}

/** Bottom sheet with filter + sort chips. Changes apply on "Show results". */
export function FilterSheet({
  visible,
  value,
  onClose,
  onApply,
  sorts,
  brands,
  showCondition,
  showPta,
  showInStock,
}: Props) {
  const { t } = useI18n();
  const insets = useSafeAreaInsets();
  // Mounted only while open, so the draft starts from the applied filters each time.
  const [draft, setDraft] = useState(value);
  const set = <K extends keyof FilterState>(k: K, v: FilterState[K]) =>
    setDraft((d) => ({ ...d, [k]: v }));
  const pick = <K extends "brand" | "band" | "condition" | "pta">(k: K, v: FilterState[K]) =>
    set(k, draft[k] === v ? null : v);

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <Pressable style={styles.scrim} onPress={onClose} accessibilityLabel={t("app.close")} />
      <View style={[styles.sheet, { paddingBottom: insets.bottom + space.md }]}>
        <View style={styles.head}>
          <Txt variant="title" accessibilityRole="header">
            {t("filters.title")}
          </Txt>
          <Pressable
            onPress={onClose}
            accessibilityRole="button"
            accessibilityLabel={t("app.close")}
            style={styles.close}
          >
            <Icon name="close" size={22} />
          </Pressable>
        </View>
        <ScrollView contentContainerStyle={styles.body}>
          <Group title={t("filters.sort")}>
            {sorts.map((s, i) => (
              <Chip
                key={s}
                label={t(`filters.sorts.${s}`)}
                selected={draft.sort === s || (!draft.sort && i === 0)}
                onPress={() => set("sort", s)}
              />
            ))}
          </Group>
          {showInStock ? (
            <Group title={t("store.inStockOnly")}>
              <Chip
                label={t("store.inStockOnly")}
                selected={draft.inStock}
                onPress={() => set("inStock", !draft.inStock)}
              />
            </Group>
          ) : null}
          <Group title={t("filters.price")}>
            {PRICE_BANDS.map((b) => (
              <Chip
                key={b.id}
                label={bandLabel(t, b.id)}
                selected={draft.band === b.id}
                onPress={() => pick("band", b.id)}
              />
            ))}
          </Group>
          {brands && brands.length > 0 ? (
            <Group title={t("filters.brand")}>
              {brands.map((b) => (
                <Chip
                  key={b.slug}
                  label={b.name}
                  selected={draft.brand === b.slug}
                  onPress={() => pick("brand", b.slug)}
                />
              ))}
            </Group>
          ) : null}
          {showPta ? (
            <Group title={t("filters.pta")}>
              {PTA_STATUSES.filter((s) => s !== "cpid_patched").map((s) => (
                <Chip
                  key={s}
                  label={t(`pta.status.${s}`)}
                  selected={draft.pta === s}
                  onPress={() => pick("pta", s)}
                />
              ))}
            </Group>
          ) : null}
          {showCondition ? (
            <Group title={t("filters.condition")}>
              {MARKET_CONDITIONS.map((c) => (
                <Chip
                  key={c}
                  label={t(`condition.${c}`)}
                  selected={draft.condition === c}
                  onPress={() => pick("condition", c)}
                />
              ))}
            </Group>
          ) : null}
        </ScrollView>
        <View style={styles.actions}>
          <View style={styles.flex}>
            <Button
              label={t("filters.clear")}
              kind="secondary"
              onPress={() => setDraft({ ...EMPTY_FILTERS, sort: draft.sort })}
              full
            />
          </View>
          <View style={styles.flex}>
            <Button label={t("filters.apply")} onPress={() => onApply(draft)} full />
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  scrim: { flex: 1, backgroundColor: colors.scrim },
  sheet: {
    maxHeight: "85%",
    backgroundColor: colors.paper,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingTop: space.md,
  },
  head: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: space.lg,
  },
  close: { width: TAP, height: TAP, alignItems: "center", justifyContent: "center" },
  body: { padding: space.lg, gap: space.xl },
  group: { gap: space.sm },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: space.sm },
  actions: {
    flexDirection: "row",
    gap: space.md,
    paddingHorizontal: space.lg,
    paddingTop: space.md,
    borderTopWidth: 1,
    borderTopColor: colors.mist,
  },
  flex: { flex: 1, borderRadius: radius.button },
});
