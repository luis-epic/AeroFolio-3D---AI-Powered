export interface RateLimitResult {
  allowed: boolean;
  retryAfter: number;
}

export interface RateLimiter {
  check(key: string, maxRequests: number): RateLimitResult;
}

interface RateBucket {
  count: number;
  resetAt: number;
}

/**
 * In-memory per-key rate limiter with periodic stale-entry pruning.
 */
export class InMemoryRateLimiter implements RateLimiter {
  private readonly buckets = new Map<string, RateBucket>();
  private readonly windowMs: number;
  private readonly maxTrackedKeys: number;

  constructor(windowMs: number, maxTrackedKeys = 4000) {
    this.windowMs = windowMs;
    this.maxTrackedKeys = maxTrackedKeys;
  }

  check(key: string, maxRequests: number): RateLimitResult {
    const now = Date.now();
    const bucket = this.buckets.get(key);

    if (!bucket || now > bucket.resetAt) {
      this.buckets.set(key, { count: 1, resetAt: now + this.windowMs });
      if (this.buckets.size > this.maxTrackedKeys) {
        this.pruneExpired(now);
      }
      return { allowed: true, retryAfter: 0 };
    }

    if (bucket.count >= maxRequests) {
      return { allowed: false, retryAfter: Math.ceil((bucket.resetAt - now) / 1000) };
    }

    bucket.count += 1;
    return { allowed: true, retryAfter: 0 };
  }

  private pruneExpired(now: number): void {
    for (const [k, v] of this.buckets) {
      if (now > v.resetAt) {
        this.buckets.delete(k);
      }
    }
  }
}
