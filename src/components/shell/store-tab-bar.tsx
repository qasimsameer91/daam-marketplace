import { router, type Tabs } from "expo-router";
import type { ComponentProps } from "react";
import { ArrowLeftRight, House, LayoutGrid, Search, ShoppingCart, type LucideIcon } from "lucide-react-native";
import { Pressable, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { T } from "@/components/t";
import { useCart } from "@/hooks/use-cart";
import { useI18n } from "@/hooks/use-i18n";
import { colors } from "@/lib/theme";

export type BottomTabBarProps = Parameters<NonNullable<ComponentProps<typeof Tabs>["tabBar"]>>[0];

const ITEMS: { route: string; label: string; Icon: LucideIcon }[] = [
  { route: "index", label: "w.DaamStore.navStore", Icon: House },
  { route: "brands", label: "w.DaamStore.navBrands", Icon: LayoutGrid },
  { route: "search", label: "w.DaamStore.navSearch", Icon: Search },
  { route: "cart", label: "w.DaamStore.cart", Icon: ShoppingCart },
  { route: "market", label: "w.DaamStore.navMarketplace", Icon: ArrowLeftRight },
];

/**
 * The website's store bottom bar on phones (`StoreMobileNav`): Store, Brands, Search, Cart,
 * Marketplace, 64 px tall, glass ground, 19 px icons at stroke 1.7, 10.5 px labels.
 * Search opens the search sheet instead of switching tabs, as on the website.
 */
export function StoreTabBar({ state, navigateToTab }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const { t } = useI18n();
  const count = useCart().items.length;
  const current = state.routes[state.index]?.name;
  return (
    <View style={[styles.bar, { paddingBottom: insets.bottom }]} accessibilityRole="tablist">
      {ITEMS.map(({ route, label, Icon }) => {
        const active = current === route;
        return (
          <Pressable
            key={route}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            onPress={() => {
              if (route === "search") {
                router.push("/search");
                return;
              }
              const target = state.routes.find((r) => r.name === route);
              if (target && !active) navigateToTab(target.key);
            }}
            style={styles.item}
          >
            <View style={styles.iconBox}>
              <Icon size={19} strokeWidth={1.7} color={active ? colors.ink : colors.slate} />
            </View>
            <T s={10.5} lh={13.65} w={active ? 600 : 400} c={active ? "ink" : "slate"} numberOfLines={1} style={styles.label}>
              {t(label)}
            </T>
            {route === "cart" && count > 0 ? (
              <View style={styles.badge}>
                <T s={10} lh={13} w={700}>
                  {String(count)}
                </T>
              </View>
            ) : null}
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: "row",
    backgroundColor: colors.tabBar,
    borderTopWidth: 1,
    borderTopColor: colors.tabBarLine,
  },
  item: { flex: 1, minHeight: 64, alignItems: "center", justifyContent: "center", gap: 4, paddingHorizontal: 2 },
  iconBox: { height: 28, width: 44, alignItems: "center", justifyContent: "center", borderRadius: 999 },
  label: { maxWidth: "100%" },
  badge: {
    position: "absolute",
    top: 6,
    end: "50%",
    marginEnd: -22,
    minWidth: 16,
    paddingHorizontal: 4,
    backgroundColor: colors.lime,
    borderRadius: 7,
    alignItems: "center",
  },
});
