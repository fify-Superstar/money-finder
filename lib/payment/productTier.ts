import {
  classifyPaidProductTier,
  type PaidProductTier,
} from "./verifySession.ts";

/**
 * Product tier for a checkout Stripe has already accepted.
 * Verified payments are AUD, so this uses the same A$47 / A$97 split as
 * checkout. A$0 tester redemptions stay Standard. Anything unclassified
 * stays Standard, so the A$47 result is unchanged.
 */
export function productTierFromVerifiedAmount(
  amountTotal: number | null | undefined,
): PaidProductTier {
  return classifyPaidProductTier(amountTotal, "aud") ?? "standard";
}
