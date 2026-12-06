import assert from "node:assert/strict";
import test from "node:test";
import { createRateLimitStore, takeRateLimit } from "./rateLimit.ts";

test("rate limit allows a burst then blocks until the window resets", () => {
  const store = createRateLimitStore();
  const first = takeRateLimit(store, "ip", 2, 1_000, 0);
  const second = takeRateLimit(store, "ip", 2, 1_000, 10);
  const third = takeRateLimit(store, "ip", 2, 1_000, 20);
  const later = takeRateLimit(store, "ip", 2, 1_000, 1_000);

  assert.equal(first.allowed, true);
  assert.equal(second.allowed, true);
  assert.equal(third.allowed, false);
  assert.equal(third.retryAfterSeconds, 1);
  assert.equal(later.allowed, true);
});
