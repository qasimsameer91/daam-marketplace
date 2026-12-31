import { Geist_400Regular } from "@expo-google-fonts/geist/400Regular";
import { Geist_500Medium } from "@expo-google-fonts/geist/500Medium";
import { Geist_700Bold } from "@expo-google-fonts/geist/700Bold";
import { Geist_800ExtraBold } from "@expo-google-fonts/geist/800ExtraBold";
import { GeistMono_500Medium } from "@expo-google-fonts/geist-mono/500Medium";
import { GeistMono_700Bold } from "@expo-google-fonts/geist-mono/700Bold";
import { NotoNastaliqUrdu_400Regular } from "@expo-google-fonts/noto-nastaliq-urdu/400Regular";
import { NotoNastaliqUrdu_700Bold } from "@expo-google-fonts/noto-nastaliq-urdu/700Bold";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";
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
    Geist_400Regular,
    Geist_500Medium,
    Geist_700Bold,
    Geist_800ExtraBold,
    GeistMono_500Medium,
    GeistMono_700Bold,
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
          headerTitleStyle: { fontFamily: fonts.sansBold },
          headerShadowVisible: false,
          headerBackTitle: t("app.back"),
          contentStyle: { backgroundColor: colors.paper },
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="search" options={{ title: t("search.title"), presentation: "modal" }} />
        <Stack.Screen name="settings" options={{ title: t("settings.title") }} />
        <Stack.Screen name="phone/[slugId]" options={{ title: "" }} />
        <Stack.Screen name="listing/[slugId]" options={{ title: "" }} />
        <Stack.Screen name="laptop/[slug]" options={{ title: "" }} />
        <Stack.Screen name="part/[slug]" options={{ title: "" }} />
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
            <AppStack />
          </FavouritesProvider>
        </I18nProvider>
      </QueryClientProvider>
    </SafeAreaProvider>
  );
}
