import "server-only";
import { cacheLife } from "next/cache";
import { STORE_STATS_URL } from "./stats-url";

export { STORE_STATS_URL };

/** Store phone slugs, most viewed over the last 7 days first. Empty if the counter is unreachable. */
export async function getTrendingSlugs(limit = 12): Promise<string[]> {
  "use cache";
  // Cached for 5 minutes (so prerendering doesn't wait on, or vary with, the counter).
  cacheLife({ stale: 60, revalidate: 300, expire: 3600 });
  try {
    const res = await fetch(`${STORE_STATS_URL}/trending?days=7&limit=${limit}`);
    if (!res.ok) return [];
    const body = (await res.json()) as { items?: { id: string; views: number }[] };
    return (body.items ?? []).filter((i) => i.views > 0).map((i) => i.id);
  } catch {
    return [];
  }
}
