export type RateBucket = {
  count: number;
  resetAt: number;
};

export type RateLimitStore = Map<string, RateBucket>;

export function createRateLimitStore(): RateLimitStore {
  return new Map();
}

export function takeRateLimit(
  store: RateLimitStore,
  key: string,
  limit: number,
  windowMs: number,
  now: number,
): { allowed: boolean; retryAfterSeconds: number } {
  if (store.size > 5_000) {
    store.clear();
  }

  const current = store.get(key);
  if (!current || now >= current.resetAt) {
    store.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, retryAfterSeconds: 0 };
  }

  if (current.count >= limit) {
    return {
      allowed: false,
      retryAfterSeconds: Math.max(1, Math.ceil((current.resetAt - now) / 1000)),
    };
  }

  current.count += 1;
  return { allowed: true, retryAfterSeconds: 0 };
}

export function clientRateLimitKey(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  const first = forwarded?.split(",")[0]?.trim() ?? "";
  if (first) {
    return first.slice(0, 80);
  }

  const realIp = request.headers.get("x-real-ip")?.trim() ?? "";
  if (realIp) {
    return realIp.slice(0, 80);
  }

  return "unknown";
}
