/** Public site origin for canonical URLs and JSON-LD (no trailing slash). */
export function siteUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL ?? "https://pakfon.com").replace(/\/+$/, "");
}

/** Absolute URL for a locale-prefixed path, e.g. absoluteUrl("en", "/listing/x"). */
export function absoluteUrl(locale: string, path: string): string {
  const clean = path.startsWith("/") ? path : `/${path}`;
  return `${siteUrl()}/${locale}${clean === "/" ? "" : clean}`;
}

/** Public support mailbox (owner approved 31 Dec 2026). The only public contact; no phone number. */
export const SUPPORT_EMAIL = "hello@pakfon.com";

export type PakfonSocialId =
  "youtube" | "facebook" | "x" | "pinterest" | "medium" | "reddit" | "producthunt";

/** Pakfon's official social accounts, in footer order (owner, 1 Jan 2027). */
export const PAKFON_SOCIAL: readonly { id: PakfonSocialId; name: string; url: string }[] = [
  { id: "youtube", name: "YouTube", url: "https://www.youtube.com/@Pakfonoffical" },
  { id: "facebook", name: "Facebook", url: "https://www.facebook.com/pakfonofficial" },
  { id: "x", name: "X", url: "https://x.com/pakfonofficial" },
  { id: "pinterest", name: "Pinterest", url: "https://www.pinterest.com/pakfonpk/" },
  { id: "medium", name: "Medium", url: "https://medium.com/@pakfon" },
  { id: "reddit", name: "Reddit", url: "https://www.reddit.com/r/pakfon/" },
  { id: "producthunt", name: "Product Hunt", url: "https://www.producthunt.com/products/pakfon" },
];

/** Directory / startup profiles of Pakfon (schema only, not in the footer). */
export const PAKFON_DIRECTORY_PROFILES: readonly string[] = [
  "https://www.crunchbase.com/organization/pakfon",
  "https://www.f6s.com/pakfon",
  "https://wellfound.com/company/pakfon",
  "https://peerlist.io/pakfon",
  "https://alternativeto.net/software/pakfon/",
];

/**
 * Every official Pakfon profile, for Organization `sameAs`. Entity pages only: Wikipedia user
 * pages (User:…) are not about the organisation and are deliberately left out.
 */
export const PAKFON_PROFILES: readonly string[] = [
  ...PAKFON_SOCIAL.map((profile) => profile.url),
  ...PAKFON_DIRECTORY_PROFILES,
];
