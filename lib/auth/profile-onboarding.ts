/** The profile fields the onboarding step fills in. */
export type OnboardingProfile = { display_name: string | null; city_id: number | null } | null;

/**
 * A member needs the "name + city" step after their first verified sign-in when the profile row
 * is missing (the sign-up trigger hasn't run yet) or it lacks a display name or a city.
 */
export function needsOnboarding(profile: OnboardingProfile | undefined): boolean {
  if (!profile) return true;
  return !profile.display_name?.trim() || profile.city_id == null;
}

/** Supabase stores `auth.users.phone` without the `+`; profiles keep E.164. */
export function authPhoneToE164(phone: string | null | undefined): string | null {
  if (!phone) return null;
  const value = phone.startsWith("+") ? phone : `+${phone}`;
  return /^\+923\d{9}$/.test(value) ? value : null;
}
