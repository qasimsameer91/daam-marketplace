"use client";

import { useEffect } from "react";
import { STORE_STATS_URL } from "@/lib/store/stats-url";

/** Counts one view of a store phone per browser session; feeds "Hot right now". */
export function StoreViewBeacon({ slug }: { slug: string }) {
  useEffect(() => {
    const key = `daam-viewed:${slug}`;
    try {
      if (window.sessionStorage.getItem(key)) return;
      window.sessionStorage.setItem(key, "1");
    } catch {
      /* storage blocked: still count once per page load */
    }
    void fetch(`${STORE_STATS_URL}/view`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ id: slug }),
      keepalive: true,
    }).catch(() => undefined);
  }, [slug]);
  return null;
}
