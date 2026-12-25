/** Daam Store view counter (Cloudflare Worker + D1). Counts product-page views, no personal data. */
export const STORE_STATS_URL = "https://daam-stats.qzm-daam.workers.dev";

/** Store phone slugs, most viewed over the last 7 days first. Empty if the counter is unreachable. */
export async function getTrendingSlugs(limit = 12): Promise<string[]> {
  try {
    const res = await fetch(`${STORE_STATS_URL}/trending?days=7&limit=${limit}`, {
      next: { revalidate: 300 },
    });
    if (!res.ok) return [];
    const body = (await res.json()) as { items?: { id: string; views: number }[] };
    return (body.items ?? []).filter((i) => i.views > 0).map((i) => i.id);
  } catch {
    return [];
  }
}
