import { readAccessCookieValue } from "./gate.ts";
import { readAccessSigningSecret, verifyAccessToken } from "./accessCookie.ts";
import {
  verifyPaidCheckoutSession,
  type StripeSessionLookup,
  type VerifiedPayment,
} from "./verifySession.ts";
import type { EnvLike } from "./handoff.ts";

export type RevalidatedAccess =
  | { ok: true; payment: VerifiedPayment }
  | { ok: false };

/**
 * A signed browser token identifies a checkout; Stripe remains the authority.
 * The payment amount is returned so Premium (A$97) can be told from Standard
 * (A$47) without a second access rule.
 */
export async function revalidatePaidAccessDetails(
  cookieHeader: string | null | undefined,
  lookup?: StripeSessionLookup,
  env: EnvLike = process.env,
  nowMs = Date.now(),
): Promise<RevalidatedAccess> {
  const access = await verifyAccessToken(
    readAccessCookieValue(cookieHeader),
    readAccessSigningSecret(env),
    nowMs,
  );
  if (!access) return { ok: false };
  if (env.NODE_ENV === "production" && !access.sessionId.startsWith("cs_live_"))
    return { ok: false };
  const payment = await verifyPaidCheckoutSession(access.sessionId, lookup);
  if (!payment.ok || payment.payment.sessionId !== access.sessionId) {
    return { ok: false };
  }
  return { ok: true, payment: payment.payment };
}

/** A signed browser token identifies a checkout; Stripe remains the authority. */
export async function revalidatePaidAccess(
  cookieHeader: string | null | undefined,
  lookup?: StripeSessionLookup,
  env: EnvLike = process.env,
  nowMs = Date.now(),
): Promise<boolean> {
  return (await revalidatePaidAccessDetails(cookieHeader, lookup, env, nowMs))
    .ok;
}
