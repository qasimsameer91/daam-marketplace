import { getLocales } from "expo-localization";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { DevSettings, I18nManager, Platform } from "react-native";
import { STORAGE_KEYS, readJSON, writeJSON } from "@/lib/storage";
import { isLocale, isRtl, translate, type Locale, type Vars } from "@/lib/i18n/translate";

interface I18nValue {
  locale: Locale;
  rtl: boolean;
  ready: boolean;
  /** The layout direction changes on the next launch (React Native applies RTL at start-up). */
  needsRestart: boolean;
  t: (key: string, vars?: Vars) => string;
  setLocale: (next: Locale) => Promise<void>;
}

const I18nContext = createContext<I18nValue | null>(null);

function deviceLocale(): Locale {
  const code = getLocales()[0]?.languageCode;
  return code === "ur" ? "ur" : "en";
}

function applyDirection(locale: Locale): boolean {
  const rtl = isRtl(locale);
  if (Platform.OS === "web") {
    if (typeof document !== "undefined") {
      document.documentElement.dir = rtl ? "rtl" : "ltr";
      document.documentElement.lang = locale;
    }
    return false;
  }
  if (I18nManager.isRTL === rtl) return false;
  I18nManager.allowRTL(rtl);
  I18nManager.forceRTL(rtl);
  return true;
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>("en");
  const [ready, setReady] = useState(false);
  const [needsRestart, setNeedsRestart] = useState(false);

  useEffect(() => {
    let alive = true;
    void readJSON<unknown>(STORAGE_KEYS.locale, null).then((saved) => {
      if (!alive) return;
      const initial = isLocale(saved) ? saved : deviceLocale();
      setLocaleState(initial);
      setNeedsRestart(applyDirection(initial));
      setReady(true);
    });
    return () => {
      alive = false;
    };
  }, []);

  const setLocale = useCallback(async (next: Locale) => {
    setLocaleState(next);
    await writeJSON(STORAGE_KEYS.locale, next);
    const restart = applyDirection(next);
    setNeedsRestart(restart);
    // In development we can reload at once; release builds ask the user to reopen the app.
    if (restart && __DEV__ && Platform.OS !== "web") DevSettings.reload();
  }, []);

  const value = useMemo<I18nValue>(
    () => ({
      locale,
      rtl: isRtl(locale),
      ready,
      needsRestart,
      t: (key, vars) => translate(locale, key, vars),
      setLocale,
    }),
    [locale, ready, needsRestart, setLocale],
  );
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nValue {
  const v = useContext(I18nContext);
  if (!v) throw new Error("useI18n outside I18nProvider");
  return v;
}
