/**
 * Marketplace listing view counting (feeds the seller's shop dashboard).
 *
 * Off by default. The `daam-stats` worker would accept `listing-<shortId>` ids today, but it keeps
 * every id in one table and `/trending` ranks them together, so listing views would push Daam Store
 * phones out of "Hot right now", and the worker has no per-listing read for the dashboard yet.
 * Turn on with `NEXT_PUBLIC_LISTING_VIEW_BEACON=on` once the worker separates listing ids and
 * offers a seller-only read (see PROJECT_HANDOFF.md, 2026-12-26 shop dashboard entry).
 */
export const LISTING_VIEW_BEACON_ENABLED = process.env.NEXT_PUBLIC_LISTING_VIEW_BEACON === "on";

type SessionStore = Pick<Storage, "getItem" | "setItem">;

/**
 * True the first time `key` is seen in this browser session (and marks it seen). When storage is
 * blocked it returns true, so a view still counts once per page load.
 */
export function claimSessionView(storage: SessionStore | null | undefined, key: string): boolean {
  try {
    if (!storage) return true;
    if (storage.getItem(key)) return false;
    storage.setItem(key, "1");
    return true;
  } catch {
    return true;
  }
}
