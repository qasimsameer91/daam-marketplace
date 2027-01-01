import { Linking } from "react-native";
import { useI18n } from "@/hooks/use-i18n";
import { webUrl } from "@/lib/config";

/** Opens a Pakfon website page in the user's browser, in the app's language. */
export function useOpenWeb() {
  const { locale } = useI18n();
  return (path: string) => void Linking.openURL(webUrl(locale, path));
}

export function openExternal(url: string) {
  void Linking.openURL(url);
}
