// Site-wide settings the admin can tweak without touching code.
// Persists in localStorage for now; later patch will sync to Supabase.

export const SITE_SETTINGS_KEY = "daam-site-settings";

export interface SiteSettings {
  sellersUnlocked: boolean;
  tickerMessages: string[];
  storeTitle: string;
  storeIntro: string;
  secureBadge: string;
  deliveryDays: string; // e.g. "14-20"
  marginPkr: number; // default margin added
}

export const DEFAULT_SETTINGS: SiteSettings = {
  sellersUnlocked: false,
  tickerMessages: [
    "Brand new, box-packed phones — sealed by Daam",
    "PTA-approved stock only",
    "Delivery in 14–20 days — right to your door",
    "Transparent prices — no haggling on Daam stock",
    "Latest iPhone, Samsung, Infinix, Tecno & more",
    "Unboxing video required — it's your proof",
    "New arrivals added every week",
    "Sahi phone. Sahi daam.",
  ],
  storeTitle: "New mobiles",
  storeIntro:
    "Brand-new, sealed phones sold and backed by Daam. Buy with confidence — every set is official, PTA-approved stock.",
  secureBadge: "Secure checkout",
  deliveryDays: "14-20",
  marginPkr: 2000,
};

export function readSettings(): SiteSettings {
  if (typeof window === "undefined") return DEFAULT_SETTINGS;
  try {
    const raw = window.localStorage.getItem(SITE_SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<SiteSettings>;
    return { ...DEFAULT_SETTINGS, ...parsed };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function writeSettings(s: SiteSettings): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(SITE_SETTINGS_KEY, JSON.stringify(s));
  } catch {
    /* quota or disabled storage */
  }
}
