import { Tabs } from "expo-router";
import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { FloatingDoctor } from "@/components/shell/floating-doctor";
import { StoreTabBar } from "@/components/shell/store-tab-bar";

/** Bottom tabs: the website's store bottom bar, with the Phone Doctor button floating above it. */
export default function TabsLayout() {
  const insets = useSafeAreaInsets();
  return (
    <Tabs
      screenOptions={{ headerShown: false }}
      tabBar={(props) => (
        <View>
          <FloatingDoctor bottom={65 + insets.bottom + 11} />
          <StoreTabBar {...props} />
        </View>
      )}
    >
      <Tabs.Screen name="index" />
      <Tabs.Screen name="brands" />
      <Tabs.Screen name="search" />
      <Tabs.Screen name="cart" />
      <Tabs.Screen name="market" />
    </Tabs>
  );
}
