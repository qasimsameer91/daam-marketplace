/**
 * Supabase client for email-code sign-in. Created only when EXPO_PUBLIC_SUPABASE_URL and
 * EXPO_PUBLIC_SUPABASE_ANON_KEY are set; otherwise `supabase` is null and the Account screen shows
 * "Sign-in coming soon". The anon/publishable key is public by design (row level security protects
 * data); never put a service-role key in the app.
 *
 * Sessions are kept in the device keystore (expo-secure-store), split into chunks because
 * SecureStore values should stay under ~2 KB. On web (dev screenshots only) AsyncStorage is used.
 */
import AsyncStorage from "@react-native-async-storage/async-storage";
import { createClient, type SupportedStorage } from "@supabase/supabase-js";
import * as SecureStore from "expo-secure-store";
import { AppState, Platform } from "react-native";
import { config, isAuthConfigured } from "@/lib/config";

const CHUNK = 1800;
const safeKey = (key: string) => key.replace(/[^A-Za-z0-9._-]/g, "_");

const secureStorage: SupportedStorage = {
  async getItem(key) {
    const k = safeKey(key);
    const count = Number(await SecureStore.getItemAsync(`${k}.n`));
    if (!Number.isInteger(count) || count <= 0) return null;
    const parts: string[] = [];
    for (let i = 0; i < count; i++) {
      const part = await SecureStore.getItemAsync(`${k}.${i}`);
      if (part === null) return null;
      parts.push(part);
    }
    return parts.join("");
  },
  async setItem(key, value) {
    const k = safeKey(key);
    await secureStorage.removeItem(key);
    const count = Math.ceil(value.length / CHUNK);
    for (let i = 0; i < count; i++) {
      await SecureStore.setItemAsync(`${k}.${i}`, value.slice(i * CHUNK, (i + 1) * CHUNK));
    }
    await SecureStore.setItemAsync(`${k}.n`, String(count));
  },
  async removeItem(key) {
    const k = safeKey(key);
    const count = Number(await SecureStore.getItemAsync(`${k}.n`));
    for (let i = 0; i < (Number.isInteger(count) ? count : 0); i++) {
      await SecureStore.deleteItemAsync(`${k}.${i}`);
    }
    await SecureStore.deleteItemAsync(`${k}.n`);
  },
};

export const supabase = isAuthConfigured
  ? createClient(config.supabaseUrl!, config.supabaseAnonKey!, {
      auth: {
        storage: Platform.OS === "web" ? AsyncStorage : secureStorage,
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: false,
        // PKCE: Google sign-in returns a one-time code to pakfon://auth-callback.
        flowType: "pkce",
      },
    })
  : null;

if (supabase && Platform.OS !== "web") {
  // Refresh tokens only while the app is in the foreground (Supabase's React Native advice).
  AppState.addEventListener("change", (state) => {
    if (state === "active") void supabase.auth.startAutoRefresh();
    else void supabase.auth.stopAutoRefresh();
  });
}

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
/** Supabase email codes are 6 digits by default; the project setting allows up to 10. */
export const OTP_RE = /^\d{6,10}$/;
