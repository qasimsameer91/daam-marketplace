"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { mySavedListingIds, setListingSaved } from "./actions";

/**
 * One shared, lazily loaded copy of the member's saved listing ids for the page. The first real
 * listing (uuid id) on screen asks the server once; every heart on the page reads the same set.
 */

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const isRealListingId = (id: string | undefined): id is string => Boolean(id && UUID.test(id));

type Snapshot = { loaded: boolean; signedIn: boolean; ids: ReadonlySet<string> };
let snapshot: Snapshot = { loaded: false, signedIn: false, ids: new Set() };
let loading: Promise<void> | null = null;
const listeners = new Set<() => void>();

function emit(next: Snapshot) {
  snapshot = next;
  for (const l of listeners) l();
}

function load() {
  loading ??= mySavedListingIds()
    .then((r) => emit({ loaded: true, signedIn: r.signedIn, ids: new Set(r.signedIn ? r.ids : []) }))
    .catch(() => emit({ loaded: true, signedIn: false, ids: new Set() }));
  return loading;
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};
const server: Snapshot = { loaded: false, signedIn: false, ids: new Set() };

export type SaveOutcome = "saved" | "removed" | "signed_out" | "failed";

/** `saved` for a real listing id, and `toggle()` that persists it. Samples: always local-only. */
export function useSavedListing(listingId: string | undefined, enabled: boolean) {
  const real = enabled && isRealListingId(listingId);
  const state = useSyncExternalStore(subscribe, () => snapshot, () => server);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (real) void load();
  }, [real]);

  const saved = real ? state.ids.has(listingId) : false;

  async function toggle(next: boolean): Promise<SaveOutcome> {
    if (!real) return next ? "saved" : "removed";
    await load();
    if (!snapshot.signedIn) return "signed_out";
    const before = snapshot.ids;
    const ids = new Set(before);
    if (next) ids.add(listingId);
    else ids.delete(listingId);
    emit({ ...snapshot, ids }); // optimistic
    setBusy(true);
    const result = await setListingSaved({ listingId, saved: next }).catch(() => null);
    setBusy(false);
    if (!result?.ok) {
      emit({ ...snapshot, ids: before });
      return result?.error === "not_signed_in" ? "signed_out" : "failed";
    }
    return next ? "saved" : "removed";
  }

  return { real, loaded: state.loaded, saved, busy, toggle };
}
