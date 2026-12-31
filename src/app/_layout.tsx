import { Inter_400Regular } from "@expo-google-fonts/inter/400Regular";
import { Inter_500Medium } from "@expo-google-fonts/inter/500Medium";
import { Inter_600SemiBold } from "@expo-google-fonts/inter/600SemiBold";
import { Inter_700Bold } from "@expo-google-fonts/inter/700Bold";
import { Inter_800ExtraBold } from "@expo-google-fonts/inter/800ExtraBold";
import { NotoNaskhArabic_400Regular } from "@expo-google-fonts/noto-naskh-arabic/400Regular";
import { NotoNaskhArabic_500Medium } from "@expo-google-fonts/noto-naskh-arabic/500Medium";
import { NotoNaskhArabic_600SemiBold } from "@expo-google-fonts/noto-naskh-arabic/600SemiBold";
import { NotoNaskhArabic_700Bold } from "@expo-google-fonts/noto-naskh-arabic/700Bold";
import { NotoNastaliqUrdu_400Regular } from "@expo-google-fonts/noto-nastaliq-urdu/400Regular";
import { NotoNastaliqUrdu_700Bold } from "@expo-google-fonts/noto-nastaliq-urdu/700Bold";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { CartProvider } from "@/hooks/use-cart";
import { FavouritesProvider } from "@/hooks/use-favourites";
import { I18nProvider, useI18n } from "@/hooks/use-i18n";
import { ApiError } from "@/lib/api/client";
import { colors, fonts } from "@/lib/theme";

void SplashScreen.preventAutoHideAsync();

function makeClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 5 * 60_000,
        gcTime: 30 * 60_000,
        // A missing item won't appear by retrying.
        retry: (count, err) => !(err instanceof ApiError && err.kind === "not_found") && count < 2,
      },
    },
  });
}

function AppStack() {
  const { t, ready } = useI18n();
  const [fontsLoaded, fontError] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
    Inter_800ExtraBold,
    NotoNaskhArabic_400Regular,
    NotoNaskhArabic_500Medium,
    NotoNaskhArabic_600SemiBold,
    NotoNaskhArabic_700Bold,
    NotoNastaliqUrdu_400Regular,
    NotoNastaliqUrdu_700Bold,
  });
  const loaded = (fontsLoaded || !!fontError) && ready;
  useEffect(() => {
    if (loaded) void SplashScreen.hideAsync();
  }, [loaded]);
  if (!loaded) return null;

  return (
    <>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerTintColor: colors.ink,
          headerStyle: { backgroundColor: colors.paper },
          headerTitleStyle: { fontFamily: fonts.sansSemi },
          headerShadowVisible: false,
          headerBackTitle: t("app.back"),
          contentStyle: { backgroundColor: colors.paper },
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="search" options={{ headerShown: false, presentation: "modal" }} />
        <Stack.Screen name="settings" options={{ title: t("settings.title") }} />
        <Stack.Screen name="saved" options={{ title: t("tabs.favourites") }} />
        <Stack.Screen name="account" options={{ title: t("tabs.account") }} />
        <Stack.Screen name="store" options={{ headerShown: false }} />
        <Stack.Screen name="laptops" options={{ headerShown: false }} />
        <Stack.Screen name="pc" options={{ headerShown: false }} />
        <Stack.Screen name="market/phones" options={{ headerShown: false }} />
        <Stack.Screen name="phone/[slugId]" options={{ headerShown: false }} />
        <Stack.Screen name="listing/[slugId]" options={{ headerShown: false }} />
        <Stack.Screen name="laptop/[slug]" options={{ headerShown: false }} />
        <Stack.Screen name="part/[slug]" options={{ headerShown: false }} />
      </Stack>
    </>
  );
}

export default function RootLayout() {
  const [client] = useState(makeClient);
  return (
    <SafeAreaProvider>
      <QueryClientProvider client={client}>
        <I18nProvider>
          <FavouritesProvider>
            <CartProvider>
              <AppStack />
            </CartProvider>
          </FavouritesProvider>
        </I18nProvider>
      </QueryClientProvider>
    </SafeAreaProvider>
  );
}
