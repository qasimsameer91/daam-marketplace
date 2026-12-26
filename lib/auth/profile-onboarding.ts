/**
 * Member details (display name + city).
 *
 * Members sign in with Google or email, so most of them have no `profiles` row: that row needs a
 * verified phone (`profiles.phone_e164` is NOT NULL) and is only made before the first listing.
 * Until then the name and city live in Supabase `user_metadata` under Daam's own keys (Google
 * writes `name` / `full_name` there on every sign-in, so those are only used as a suggestion).
 * Once a profile exists, its columns win.
 */
export const MEMBER_NAME_KEY = "daam_name";
export const MEMBER_CITY_KEY = "daam_city_id";

/** The profile fields the onboarding step fills in. */
export type OnboardingProfile = { display_name: string | null; city_id: number | null } | null;

type Metadata = Record<string, unknown> | null | undefined;

const NAME_MAX = 40;

/** A member needs the "name + city" step while either is missing. */
export function needsOnboarding(profile: OnboardingProfile | undefined): boolean {
  if (!profile) return true;
  return !profile.display_name?.trim() || profile.city_id == null;
}

function cleanName(value: unknown): string {
  return typeof value === "string" ? value.normalize("NFC").replace(/\s+/g, " ").trim() : "";
}

function cleanCityId(value: unknown): number | null {
  const n = typeof value === "string" && /^\d+$/.test(value) ? Number(value) : value;
  return typeof n === "number" && Number.isInteger(n) && n > 0 && n <= 32767 ? n : null;
}

/** Name + city a member saved in `user_metadata` (Daam keys only). */
export function readMemberMetadata(metadata: Metadata): { name: string; cityId: number | null } {
  return {
    name: cleanName(metadata?.[MEMBER_NAME_KEY]).slice(0, NAME_MAX),
    cityId: cleanCityId(metadata?.[MEMBER_CITY_KEY]),
  };
}

/** Name to pre-fill on onboarding, from what Google put in the metadata (never saved as-is). */
export function suggestedMemberName(metadata: Metadata): string {
  for (const key of ["full_name", "name"]) {
    const value = cleanName(metadata?.[key]);
    if (value && !/[<>\p{Cc}]/u.test(value)) return value.slice(0, NAME_MAX);
  }
  return "";
}

/** What the app shows for a member: profile columns first, then the saved metadata. */
export function memberDetails(
  metadata: Metadata,
  profile: OnboardingProfile | undefined,
): { displayName: string; cityId: number | null; needsOnboarding: boolean } {
  const saved = readMemberMetadata(metadata);
  const displayName = profile?.display_name?.trim() || saved.name;
  const cityId = profile?.city_id ?? saved.cityId;
  return {
    displayName,
    cityId,
    needsOnboarding: needsOnboarding({ display_name: displayName, city_id: cityId }),
  };
}

/** Supabase stores `auth.users.phone` without the `+`; profiles keep E.164. */
export function authPhoneToE164(phone: string | null | undefined): string | null {
  if (!phone) return null;
  const value = phone.startsWith("+") ? phone : `+${phone}`;
  return /^\+923\d{9}$/.test(value) ? value : null;
}
