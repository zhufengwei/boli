export interface InMemoryRateLimiterOptions {
  windowMs: number;
  maxRequests: number;
  maxTrackedKeys?: number;
}

export interface InMemoryRateLimiter {
  isRateLimited: (key: string, now?: number) => boolean;
  getTrackedKeyCount: () => number;
}

/**
 * Process-local fallback limiter for deployments without a shared rate-limit store.
 *
 * The reserved overflow bucket bounds memory when callers present many distinct
 * identities. This does not provide a cross-instance limit; use a shared store
 * or edge rate limiting when deploying multiple application instances.
 */
export function createInMemoryRateLimiter({
  windowMs,
  maxRequests,
  maxTrackedKeys = 5_000,
}: InMemoryRateLimiterOptions): InMemoryRateLimiter {
  if (!Number.isFinite(windowMs) || windowMs <= 0) {
    throw new Error("windowMs must be a positive finite number");
  }
  if (!Number.isInteger(maxRequests) || maxRequests < 1) {
    throw new Error("maxRequests must be a positive integer");
  }
  if (!Number.isInteger(maxTrackedKeys) || maxTrackedKeys < 2) {
    throw new Error("maxTrackedKeys must be an integer of at least 2");
  }

  const entries = new Map<string, { count: number; resetAt: number }>();
  const overflowKey = "\u0000rate-limit-overflow";

  const isRateLimited = (identity: string, now = Date.now()): boolean => {
    let key = identity;

    // Reserve one slot for all new identities after the configured capacity.
    // Expired entries are reclaimed before switching new identities to overflow.
    if (!entries.has(key) && entries.size >= maxTrackedKeys - 1) {
      for (const [entryKey, entry] of entries) {
        if (entry.resetAt <= now) entries.delete(entryKey);
      }
      if (!entries.has(key) && entries.size >= maxTrackedKeys - 1) {
        key = overflowKey;
      }
    }

    const current = entries.get(key);
    if (!current || current.resetAt <= now) {
      entries.set(key, { count: 1, resetAt: now + windowMs });
      return false;
    }

    current.count += 1;
    return current.count > maxRequests;
  };

  return {
    isRateLimited,
    getTrackedKeyCount: () => entries.size,
  };
}
