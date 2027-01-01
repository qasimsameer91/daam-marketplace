/**
 * Runtime configuration from public env vars (EXPO_PUBLIC_* are inlined at build time; they are
 * not secrets). Never hard-code keys here: set them in `.env.local` or as EAS environment
 * variables. See README.md.
 */
export type DataSource = "auto" | "api" | "fixture";

const DEFAULT_API_URL = "https://pakfon.com";

function clean(url: string | undefined): string | null {
  const v = url?.trim();
  if (!v) return null;
  return /^https?:\/\//.test(v) ? v.replace(/\/+$/, "") : null;
}

function dataSource(v: string | undefined): DataSource {
  return v === "api" || v === "fixture" ? v : "auto";
}

export const config = {
  /** Pakfon website: the JSON API lives under `${apiUrl}/api/app/v1`, pages under `${apiUrl}/<locale>/…`. */
  apiUrl:
    clean(process.env.EXPO_PUBLIC_PAKFON_API_URL) ??
    clean(process.env.EXPO_PUBLIC_DAAM_API_URL) ??
    DEFAULT_API_URL,
  /**
   * `auto` (default): use the live API, and fall back to the bundled snapshot when the API can't
   * be reached or the v1 routes aren't deployed yet. `api`: live API only. `fixture`: snapshot only.
   */
  dataSource: dataSource(
    process.env.EXPO_PUBLIC_PAKFON_DATA_SOURCE ?? process.env.EXPO_PUBLIC_DAAM_DATA_SOURCE,
  ),
  supabaseUrl: clean(process.env.EXPO_PUBLIC_SUPABASE_URL),
  supabaseAnonKey:
    process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY?.trim() ||
    process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim() ||
    null,
} as const;

export const isAuthConfigured = Boolean(config.supabaseUrl && config.supabaseAnonKey);

/** A page on the Pakfon website, e.g. webUrl("ur", "/listing/x") → https://…/ur/listing/x */
export function webUrl(locale: "en" | "ur", path: string): string {
  return `${config.apiUrl}/${locale}${path.startsWith("/") ? path : `/${path}`}`;
}

export const links = {
  privacy: "https://pakfon.com/en/privacy",
  deleteAccount: "https://pakfon.com/en/account/delete",
} as const;
