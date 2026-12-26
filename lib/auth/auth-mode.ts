/**
 * Feature flag for real Supabase accounts. `NEXT_PUBLIC_AUTH_MODE=real` switches on real sign-in
 * (branch feat/real-login) and real listing saving (branch feat/real-sell). Any other value, or
 * no value, keeps the frontend preview: fake login, sample dashboard, wizard saves nothing.
 *
 * Read `process.env.NEXT_PUBLIC_AUTH_MODE` literally so Next.js inlines it in client bundles.
 */
export function isRealAuthMode(value: string | undefined = process.env.NEXT_PUBLIC_AUTH_MODE) {
  return value?.trim().toLowerCase() === "real";
}
