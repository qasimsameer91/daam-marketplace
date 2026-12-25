import { isAppLocale, type AppLocale } from "@/lib/i18n/routing";
import { isDaamAdmin } from "./admin-claim";

/**
 * Admin console access rules, shared by `proxy.ts` (every request, including RSC fetches) and the
 * admin layout. Kept free of `server-only` / `next/headers` so the proxy can import it.
 *
 * - `signed_out`: no real Supabase session (or Supabase isn't configured) → /admin-login.
 * - `forbidden`: signed in but not staff → 404.
 * - `staff`, either of:
 *   - the account claimed admin once: `app_metadata.daam_admin === true` (set only with the
 *     service-role key, see `admin-claim.ts`; users can't edit app_metadata). `getUser()` reads it
 *     from the Auth server, not from the cookie.
 *   - `profiles.role` is moderator, admin or super_admin and the account isn't suspended, checked
 *     in the database by `public.is_moderator()` (security definer; see
 *     supabase/migrations/20261110102000_staff_reads.sql).
 *   An RPC error never blocks the app_metadata path; anything else that errors fails closed.
 */
export type StaffAccess = "signed_out" | "forbidden" | "staff";

/** The slice of a Supabase client the check needs (keeps tests free of the real SDK). */
export type StaffCheckClient = {
  auth: {
    getUser: () => PromiseLike<{
      data: { user: { id: string; app_metadata?: Record<string, unknown> | null } | null };
      error: unknown;
    }>;
  };
  rpc: (fn: "is_moderator") => PromiseLike<{ data: unknown; error: unknown }>;
};

export async function resolveStaffAccess(client: StaffCheckClient): Promise<StaffAccess> {
  try {
    const {
      data: { user },
      error,
    } = await client.auth.getUser();
    if (error || !user) return "signed_out";
    if (isDaamAdmin(user)) return "staff";
    return (await moderatorCheck(client)) ? "staff" : "forbidden";
  } catch {
    return "signed_out";
  }
}

async function moderatorCheck(client: StaffCheckClient): Promise<boolean> {
  try {
    const { data: allowed, error } = await client.rpc("is_moderator");
    return !error && allowed === true;
  } catch {
    return false;
  }
}

/** Returns the locale when `pathname` is the admin console (`/en/admin`, `/ur/admin/users`, …). */
export function matchAdminPath(pathname: string): AppLocale | null {
  const match = /^\/([^/]+)\/admin(?:\/|$)/.exec(pathname);
  const locale = match?.[1];
  return isAppLocale(locale) ? locale : null;
}

/** Where signed-out visitors to the admin console go. */
export const ADMIN_LOGIN_PATH = "/admin-login";

export function supabaseConfigured(): boolean {
  return Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
}
