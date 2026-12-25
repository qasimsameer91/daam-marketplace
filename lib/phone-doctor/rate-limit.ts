/**
 * Light in-memory rate limit (fixed window per key). Per server instance only, which is enough
 * to stop one browser hammering the check; a shared store (Upstash, plan §2) replaces it later.
 * Keys are kept in memory only and never logged.
 */
export interface RateLimiter {
  check(key: string, now?: number): { ok: true } | { ok: false; retryAfterSeconds: number };
  size(): number;
}

export function createRateLimiter({
  limit,
  windowMs,
  maxKeys = 5_000,
}: {
  limit: number;
  windowMs: number;
  maxKeys?: number;
}): RateLimiter {
  const hits = new Map<string, { count: number; resetAt: number }>();

  const sweep = (now: number) => {
    for (const [key, entry] of hits) if (entry.resetAt <= now) hits.delete(key);
    // Still too many: drop the oldest windows first (Map keeps insertion order).
    while (hits.size >= maxKeys) {
      const oldest = hits.keys().next().value;
      if (oldest === undefined) break;
      hits.delete(oldest);
    }
  };

  return {
    check(key, now = Date.now()) {
      const entry = hits.get(key);
      if (!entry || entry.resetAt <= now) {
        if (!entry && hits.size >= maxKeys) sweep(now);
        hits.delete(key);
        hits.set(key, { count: 1, resetAt: now + windowMs });
        return { ok: true };
      }
      if (entry.count >= limit) {
        return {
          ok: false,
          retryAfterSeconds: Math.max(1, Math.ceil((entry.resetAt - now) / 1000)),
        };
      }
      entry.count += 1;
      return { ok: true };
    },
    size: () => hits.size,
  };
}

/** First address in x-forwarded-for, else x-real-ip, else a shared bucket. */
export function clientKey(headers: Headers): string {
  const forwarded = headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwarded || headers.get("x-real-ip")?.trim() || "unknown";
}
