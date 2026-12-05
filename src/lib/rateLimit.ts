/**
 * Best-effort in-memory sliding-window rate limiter (per server instance).
 * In serverless deployments each instance maintains its own window map.
 */
export const RATE_LIMIT_MAX_REQUESTS = 10;
export const RATE_LIMIT_WINDOW_MS = 60_000;

const requestTimestamps = new Map<string, number[]>();

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

/** Checks and records a request against the per-instance sliding window for an IP. */
export function checkRateLimit(
  identifier: string,
  now: number = Date.now()
): RateLimitResult {
  const windowStart = now - RATE_LIMIT_WINDOW_MS;
  const existing = requestTimestamps.get(identifier) ?? [];
  const recent = existing.filter((ts) => ts > windowStart);

  if (recent.length >= RATE_LIMIT_MAX_REQUESTS) {
    const oldest = recent[0];
    const retryAfterMs = Math.max(1000, oldest + RATE_LIMIT_WINDOW_MS - now);
    requestTimestamps.set(identifier, recent);
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds: Math.ceil(retryAfterMs / 1000),
    };
  }

  recent.push(now);
  requestTimestamps.set(identifier, recent);

  // Light opportunistic cleanup if map grows large
  if (requestTimestamps.size > 1000) {
    for (const [key, timestamps] of requestTimestamps.entries()) {
      const valid = timestamps.filter((ts) => ts > windowStart);
      if (valid.length === 0) {
        requestTimestamps.delete(key);
      } else {
        requestTimestamps.set(key, valid);
      }
    }
  }

  return {
    allowed: true,
    remaining: RATE_LIMIT_MAX_REQUESTS - recent.length,
    retryAfterSeconds: 0,
  };
}

/** Clears all stored sliding-window timestamps (used in tests). */
export function resetRateLimiter(): void {
  requestTimestamps.clear();
}
