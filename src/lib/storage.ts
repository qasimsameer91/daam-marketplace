/** Small JSON wrapper over AsyncStorage (works on Android, iOS and web). Never throws. */
import AsyncStorage from "@react-native-async-storage/async-storage";

export const STORAGE_KEYS = {
  favourites: "daam.favourites.v1",
  locale: "daam.locale.v1",
  cart: "pakfon.cart.v1",
} as const;

export async function readJSON<T>(key: string, fallback: T): Promise<T> {
  try {
    const raw = await AsyncStorage.getItem(key);
    return raw === null ? fallback : (JSON.parse(raw) as T);
  } catch {
    return fallback;
  }
}

export async function writeJSON(key: string, value: unknown): Promise<void> {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage full or unavailable: favourites stay in memory for this session */
  }
}
