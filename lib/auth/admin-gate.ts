import { isAppLocale, type AppLocale } from "@/lib/i18n/routing";

/**
 * Admin console access rules, shared by `proxy.ts` (every request, including RSC fetches) and the
 * admin layout. Kept free of `server-only` / `next/headers` so the proxy can import it.
 *
 * - `signed_out`: no real Supabase session (or Supabase isn't configured) → /login.
 * - `forbidden`: signed in but not staff → 404.
 * - `staff`: `profiles.role` is moderator, admin or super_admin and the account isn't suspended,
 *   checked in the database by `public.is_moderator()` (security definer; see
 *   supabase/migrations/20261110102000_staff_reads.sql). Any error fails closed.
 */
export type StaffAccess = "signed_out" | "forbidden" | "staff";

/** The slice of a Supabase client the check needs (keeps tests free of the real SDK). */
export type StaffCheckClient = {
  auth: {
    getUser: () => PromiseLike<{ data: { user: { id: string } | null }; error: unknown }>;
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
    const { data: allowed, error: roleError } = await client.rpc("is_moderator");
    return !roleError && allowed === true ? "staff" : "forbidden";
  } catch {
    return "signed_out";
  }
}

/** Returns the locale when `pathname` is the admin console (`/en/admin`, `/ur/admin/users`, …). */
export function matchAdminPath(pathname: string): AppLocale | null {
  const match = /^\/([^/]+)\/admin(?:\/|$)/.exec(pathname);
  const locale = match?.[1];
  return isAppLocale(locale) ? locale : null;
}

export function supabaseConfigured(): boolean {
  return Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
}
