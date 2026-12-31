import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import { Tabs } from "expo-router";
import type { ComponentProps } from "react";
import type { ColorValue } from "react-native";
import { useI18n } from "@/hooks/use-i18n";
import { colors, fonts } from "@/lib/theme";

type IconName = ComponentProps<typeof MaterialCommunityIcons>["name"];

function tabIcon(on: IconName, off: IconName) {
  function TabIcon({ color, focused }: { color: ColorValue; focused: boolean }) {
    return <MaterialCommunityIcons name={focused ? on : off} size={24} color={color as string} />;
  }
  return TabIcon;
}

export default function TabsLayout() {
  const { t, locale } = useI18n();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.ink,
        tabBarInactiveTintColor: colors.slate,
        tabBarStyle: { backgroundColor: colors.paper, borderTopColor: colors.mist, minHeight: 60 },
        tabBarLabelStyle: {
          fontFamily: locale === "ur" ? fonts.urdu : fonts.sansMedium,
          fontSize: 11,
        },
        tabBarItemStyle: { minHeight: 48 },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{ title: t("tabs.home"), tabBarIcon: tabIcon("home", "home-outline") }}
      />
      <Tabs.Screen
        name="store"
        options={{ title: t("tabs.store"), tabBarIcon: tabIcon("shopping", "shopping-outline") }}
      />
      <Tabs.Screen
        name="market"
        options={{
          title: t("tabs.market"),
          tabBarIcon: tabIcon("storefront", "storefront-outline"),
        }}
      />
      <Tabs.Screen
        name="favourites"
        options={{ title: t("tabs.favourites"), tabBarIcon: tabIcon("heart", "heart-outline") }}
      />
      <Tabs.Screen
        name="account"
        options={{
          title: t("tabs.account"),
          tabBarIcon: tabIcon("account-circle", "account-circle-outline"),
        }}
      />
    </Tabs>
  );
}
