/**
 * Which sign-in the public site uses.
 *
 * - `demo` (default): the preview OTP — no SMS is sent, any 6 digits work, the dashboard shows the
 *   sample account. Nothing talks to Supabase Auth for members.
 * - `real`: Supabase phone OTP (SMS), real sessions, protected pages redirect to `/login`.
 *
 * Real mode needs BOTH `NEXT_PUBLIC_AUTH_MODE=real` and the public Supabase URL + anon key. Any
 * other value (missing, "REAL ", "on", …) stays in demo, so a deploy without an SMS provider keeps
 * working exactly as before. The admin sign-in (`/admin-login`) is separate and unaffected.
 *
 * `NEXT_PUBLIC_*` values are inlined at build time, so each `process.env.X` below is written out
 * in full (Next only replaces literal references).
 */
export type AuthMode = "demo" | "real";

export type AuthModeInput = {
  mode?: string | null;
  url?: string | null;
  anonKey?: string | null;
};

export function resolveAuthMode({ mode, url, anonKey }: AuthModeInput): AuthMode {
  return mode === "real" && Boolean(url) && Boolean(anonKey) ? "real" : "demo";
}

export function getAuthMode(): AuthMode {
  return resolveAuthMode({
    mode: process.env.NEXT_PUBLIC_AUTH_MODE,
    url: process.env.NEXT_PUBLIC_SUPABASE_URL,
    anonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  });
}

export function isRealAuth(): boolean {
  return getAuthMode() === "real";
}

/**
 * Same switch as `getAuthMode()`, kept for the sell flow and My listings. With no argument it is
 * exactly `isRealAuth()`; with an argument it only checks that the value is exactly "real".
 */
export function isRealAuthMode(value?: string): boolean {
  return value === undefined ? isRealAuth() : value === "real";
}
