"use client";

import { useEffect } from "react";
import { listingViewId } from "@/lib/domain/listing-views";
import { claimSessionView } from "@/lib/stats/listing-beacon";
import { STORE_STATS_URL } from "@/lib/store/stats-url";

/**
 * Counts one view of a marketplace listing per browser session. Sends only the listing's counter
 * id (no user, device or contact data). Rendered only when `LISTING_VIEW_BEACON_ENABLED`.
 */
export function ListingViewBeacon({ shortId }: { shortId: string }) {
  useEffect(() => {
    const id = listingViewId(shortId);
    let storage: Storage | null = null;
    try {
      storage = window.sessionStorage;
    } catch {
      storage = null;
    }
    if (!claimSessionView(storage, `daam-viewed:${id}`)) return;
    void fetch(`${STORE_STATS_URL}/view`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ id }),
      keepalive: true,
    }).catch(() => undefined);
  }, [shortId]);
  return null;
}
