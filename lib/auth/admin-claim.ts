/**
 * One-time "first account claims admin" rules.
 *
 * The Daam owner becomes admin by signing in once and pressing "Make this account the Daam admin".
 * The mark is `auth.users.app_metadata.daam_admin = true`, written with the service-role key.
 * Users cannot edit their own `app_metadata`, so the flag can be trusted once it is read from the
 * Auth server (`auth.getUser()`), never from a client-side session.
 *
 * Pure functions over a narrow client shape, so they are unit-tested without the real SDK.
 * Server actions pass `createAdminSupabaseClient()` (see `lib/supabase/admin.ts`).
 */

export const ADMIN_FLAG = "daam_admin" as const;

/** Auth users list page size; GoTrue caps it at 1000. */
const PER_PAGE = 1000;
/** Hard stop so a bad `nextPage` can never loop forever (50 × 1000 accounts). */
const MAX_PAGES = 50;

export type ClaimUser = {
  id: string;
  created_at?: string;
  email?: string;
  app_metadata?: Record<string, unknown> | null;
};

/** The slice of the service-role client the claim needs. */
export type AdminUsersClient = {
  auth: {
    admin: {
      listUsers: (params: { page: number; perPage: number }) => PromiseLike<{
        data: { users: ClaimUser[]; nextPage?: number | null } | null;
        error: unknown;
      }>;
      updateUserById: (
        id: string,
        attributes: { app_metadata: Record<string, unknown> },
      ) => PromiseLike<{ error: unknown }>;
    };
  };
};

export type ClaimState = "unclaimed" | "claimed" | "unknown";

export type ClaimResult =
  { ok: true; already: boolean } | { ok: false; reason: "taken" | "not_allowed" | "failed" };

export function isDaamAdmin(user: Pick<ClaimUser, "app_metadata"> | null | undefined): boolean {
  return user?.app_metadata?.[ADMIN_FLAG] === true;
}

function createdAtMs(user: ClaimUser): number {
  const ms = user.created_at ? Date.parse(user.created_at) : Number.NaN;
  return Number.isNaN(ms) ? Number.POSITIVE_INFINITY : ms;
}

/** Claimed admins, earliest account first (ties broken by id so every caller agrees). */
export function claimedAdmins(users: readonly ClaimUser[]): ClaimUser[] {
  return users
    .filter(isDaamAdmin)
    .sort((a, b) => createdAtMs(a) - createdAtMs(b) || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
}

/** Every auth user, page by page. Throws on any error so callers fail closed. */
export async function listAllUsers(client: AdminUsersClient): Promise<ClaimUser[]> {
  const all: ClaimUser[] = [];
  for (let page = 1; page <= MAX_PAGES; page++) {
    const { data, error } = await client.auth.admin.listUsers({ page, perPage: PER_PAGE });
    if (error || !data) throw new Error("listUsers failed");
    all.push(...data.users);
    // Follow `nextPage` (from GoTrue's Link header) rather than page length, in case the server
    // serves fewer than PER_PAGE per page.
    if (!data.nextPage || data.users.length === 0) return all;
  }
  throw new Error("too many users to check");
}

/** `unknown` whenever the list can't be read; treat it like `claimed` (no claim, no sign-up). */
export async function getClaimState(client: AdminUsersClient): Promise<ClaimState> {
  try {
    return claimedAdmins(await listAllUsers(client)).length > 0 ? "claimed" : "unclaimed";
  } catch {
    return "unknown";
  }
}

/**
 * Optional extra lock: when `ADMIN_CLAIM_EMAIL` is set, only that address may claim. Unset means
 * the first account to claim wins, which is what the owner asked for.
 */
export function emailMayClaim(email: string | undefined, allowed: string | undefined): boolean {
  const want = allowed?.trim().toLowerCase();
  if (!want) return true;
  return (email ?? "").trim().toLowerCase() === want;
}

function withFlag(user: ClaimUser, value: true | null): Record<string, unknown> {
  // GoTrue merges app_metadata keys and deletes keys set to null; the existing keys are sent too
  // so nothing (e.g. `provider`) is lost either way.
  return { ...(user.app_metadata ?? {}), [ADMIN_FLAG]: value };
}

/**
 * Check-and-set, then re-check. Auth has no compare-and-swap, so two claims at the same moment
 * could both write the flag; the re-check keeps the earliest-created account and removes the flag
 * from every other one. If the re-check can't be read, this user's flag is rolled back.
 */
export async function claimAdmin(
  client: AdminUsersClient,
  user: ClaimUser,
  options: { allowedEmail?: string } = {},
): Promise<ClaimResult> {
  if (!emailMayClaim(user.email, options.allowedEmail)) return { ok: false, reason: "not_allowed" };

  let everyone: ClaimUser[];
  try {
    everyone = await listAllUsers(client);
  } catch {
    return { ok: false, reason: "failed" };
  }
  const before = claimedAdmins(everyone);
  if (before.length > 0) {
    return before[0]?.id === user.id ? { ok: true, already: true } : { ok: false, reason: "taken" };
  }

  const current = everyone.find((u) => u.id === user.id) ?? user;
  try {
    const { error } = await client.auth.admin.updateUserById(user.id, {
      app_metadata: withFlag(current, true),
    });
    if (error) return { ok: false, reason: "failed" };
  } catch {
    return { ok: false, reason: "failed" };
  }

  let after: ClaimUser[];
  try {
    after = claimedAdmins(await listAllUsers(client));
  } catch {
    await unsetFlag(client, { ...current, app_metadata: withFlag(current, true) });
    return { ok: false, reason: "failed" };
  }

  const winner = after[0];
  for (const extra of after.slice(1)) await unsetFlag(client, extra);
  if (!winner) return { ok: false, reason: "failed" };
  return winner.id === user.id ? { ok: true, already: false } : { ok: false, reason: "taken" };
}

async function unsetFlag(client: AdminUsersClient, user: ClaimUser): Promise<void> {
  try {
    await client.auth.admin.updateUserById(user.id, { app_metadata: withFlag(user, null) });
  } catch {
    // Best effort; the gate only trusts `=== true` and the earliest claim keeps winning.
  }
}
