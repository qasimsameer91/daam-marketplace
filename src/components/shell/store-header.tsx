import { router } from "expo-router";
import { Search, ShoppingCart } from "lucide-react-native";
import { Pressable, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { PressScale } from "@/components/motion/scroll-motion";
import { T } from "@/components/t";
import { useCart } from "@/hooks/use-cart";
import { useI18n } from "@/hooks/use-i18n";
import { colors } from "@/lib/theme";
import { StoreLogo } from "./store-logo";

/**
 * Store top bar (website `StoreTopBar`, 390 px): logo; search (every store page but the home,
 * which has its own big search), language, cart. Glass ground with a hairline under it.
 */
export function StoreHeader({ search = true }: { search?: boolean }) {
  const insets = useSafeAreaInsets();
  const { t, locale, setLocale } = useI18n();
  const count = useCart().items.length;
  return (
    <View style={[styles.bar, { paddingTop: insets.top }]}>
      <View style={styles.row}>
        <Pressable
          onPress={() => router.navigate("/")}
          accessibilityRole="link"
          accessibilityLabel={t("w.DaamStore.storeHome")}
          hitSlop={8}
        >
          <StoreLogo />
        </Pressable>
        <View style={styles.end}>
          {search ? (
            <PressScale
              onPress={() => router.push("/search")}
              accessibilityRole="button"
              accessibilityLabel={t("w.DaamStore.navSearch")}
              style={styles.round}
            >
              <Search size={18} color={colors.ink} strokeWidth={2} />
            </PressScale>
          ) : null}
          <Pressable
            onPress={() => void setLocale(locale === "en" ? "ur" : "en")}
            accessibilityRole="button"
            style={styles.lang}
          >
            <T s={13} lh={19.5} ls={-0.16}>
              {t("w.Home.switchLanguage")}
            </T>
          </Pressable>
          <PressScale
            onPress={() => router.navigate("/cart")}
            accessibilityRole="link"
            accessibilityLabel={t("w.DaamStore.cartWithCount", { count })}
            style={styles.round}
          >
            <ShoppingCart size={18} color={colors.ink} strokeWidth={2} />
            {count > 0 ? (
              <View style={styles.badge}>
                <T s={12} lh={14} w={700}>
                  {String(count)}
                </T>
              </View>
            ) : null}
          </PressScale>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    backgroundColor: colors.bar,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
    zIndex: 40,
  },
  row: { minHeight: 64, flexDirection: "row", alignItems: "center", paddingHorizontal: 16, gap: 12 },
  end: { marginStart: "auto", flexDirection: "row", alignItems: "center", gap: 8 },
  round: {
    width: 44,
    height: 44,
    borderRadius: 980,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.transparent,
  },
  lang: { minHeight: 44, paddingHorizontal: 8, justifyContent: "center" },
  badge: {
    position: "absolute",
    top: 2,
    end: 0,
    minWidth: 20,
    paddingHorizontal: 4,
    backgroundColor: colors.lime,
    borderRadius: 7,
    alignItems: "center",
  },
});
