import assert from "node:assert/strict";
import test from "node:test";
import {
  ACCESS_COOKIE_NAME,
  createAccessPayload,
  signAccessToken,
} from "./accessCookie.ts";
import { productTierFromVerifiedAmount } from "./productTier.ts";
import { revalidatePaidAccessDetails } from "./revalidateAccess.ts";
import type { CheckoutSessionSnapshot } from "./verifySession.ts";

test("verified amounts map to Premium only at A$97", () => {
  assert.equal(productTierFromVerifiedAmount(9700), "premium");
  assert.equal(productTierFromVerifiedAmount(4700), "standard");
  assert.equal(productTierFromVerifiedAmount(0), "standard");
  assert.equal(productTierFromVerifiedAmount(undefined), "standard");
  assert.equal(productTierFromVerifiedAmount(null), "standard");
});

test("a revalidated A$97 checkout keeps the amount used to show Premium", async () => {
  const now = Date.parse("2026-10-15T00:00:00Z");
  const env = {
    NODE_ENV: "production",
    PAYMENT_ACCESS_SECRET: "premium-tier-test-secret",
  };
  const sessionId = "cs_live_premium123";
  const token = await signAccessToken(
    createAccessPayload(
      {
        sessionId,
        email: null,
        paidAt: new Date(now).toISOString(),
      },
      now,
    ),
    env.PAYMENT_ACCESS_SECRET,
  );
  const paid: CheckoutSessionSnapshot = {
    id: sessionId,
    status: "complete",
    payment_status: "paid",
    amount_total: 9700,
    currency: "aud",
  };
  const details = await revalidatePaidAccessDetails(
    `${ACCESS_COOKIE_NAME}=${token}`,
    { retrieve: async () => paid },
    env,
    now,
  );
  assert.equal(details.ok, true);
  if (!details.ok) return;
  assert.equal(productTierFromVerifiedAmount(details.payment.amountTotal), "premium");

  const standard = await revalidatePaidAccessDetails(
    `${ACCESS_COOKIE_NAME}=${token}`,
    { retrieve: async () => ({ ...paid, amount_total: 4700 }) },
    env,
    now,
  );
  assert.equal(standard.ok, true);
  if (!standard.ok) return;
  assert.equal(
    productTierFromVerifiedAmount(standard.payment.amountTotal),
    "standard",
  );
});
