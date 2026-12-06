import Stripe from "stripe";
import { persistPurchaseRecord } from "../referrals/ledger.ts";
import { normalizeReferralCode } from "../referrals/code.ts";
import {
  PRODUCT_TIER_LABEL,
  TESTER_PURCHASE_LABEL,
  type PurchaseLogRecord,
  type PurchaseLogResult,
} from "../sheets/logPurchase.ts";
import {
  checkoutSnapshotFromStripe,
  classifyPaidProductTier,
  createStripeSessionLookup,
  feedbackTesterCheckoutNeedsRetrieve,
  isFeedbackTesterCheckout,
  withResolvedTesterDiscount,
  type StripeSessionLookup,
} from "./verifySession.ts";

/**
 * Stripe Checkout webhook schema pin requested for this logger.
 * The Node SDK types only list LatestApiVersion (currently 2026-08-26.dahlia).
 */
export const STRIPE_CHECKOUT_WEBHOOK_API_VERSION = "2026-07-29.dahlia";

export type StripeCheckoutWebhookResult = {
  status: number;
  body: { error?: string; received?: boolean };
};

type ConstructEvent = (
  payload: string,
  header: string,
  secret: string,
) => Stripe.Event;

type LogPurchase = (record: PurchaseLogRecord) => Promise<PurchaseLogResult>;

export type FindCheckoutSession = (
  paymentIntentId: string,
) => Promise<Stripe.Checkout.Session | null>;

function emailFromSession(session: {
  customer_details?: { email?: string | null } | null;
  customer_email?: string | null;
}): string | null {
  const detailsEmail = session.customer_details?.email?.trim();
  if (detailsEmail) {
    return detailsEmail;
  }
  const customerEmail = session.customer_email?.trim();
  return customerEmail || null;
}

function paymentIntentIdFrom(
  value: string | { id?: string | null } | null | undefined,
): string | null {
  if (typeof value === "string" && value.trim()) {
    return value.trim();
  }
  if (value && typeof value === "object" && typeof value.id === "string" && value.id.trim()) {
    return value.id.trim();
  }
  return null;
}

function createdAtFromSession(
  created: number | null | undefined,
  fallbackIso: string,
): string {
  if (typeof created === "number" && created > 0) {
    return new Date(created * 1000).toISOString();
  }
  return fallbackIso;
}

function referralCodeFromSession(
  session: { client_reference_id?: string | null },
): string | null {
  return normalizeReferralCode(session.client_reference_id);
}

/**
 * Verifies Stripe-Signature, classifies A$47 Standard vs A$97 Premium, and
 * forwards paid rows to the purchase log. A Feedback tester redemption
 * (coupon 39cS8kC8 on the single A$47 line, A$0, payment_status paid or
 * no_payment_required) is logged as tester/A$0 standard, never Premium.
 * A paid A$0 total is not a classified price, so it falls through to that
 * tester path. Does not grant browser access.
 *
 * client_reference_id on the Checkout Session is stored as the creator code.
 * charge.refunded appends a refund row for the same sale.
 */
export async function handleCheckoutSessionWebhook(
  rawBody: string,
  signature: string | null,
  secret: string | null,
  logPurchase: LogPurchase = persistPurchaseRecord,
  constructEvent: ConstructEvent = (payload, header, signingSecret) =>
    Stripe.webhooks.constructEvent(payload, header, signingSecret),
  lookup?: StripeSessionLookup,
  findCheckoutSession: FindCheckoutSession = defaultFindCheckoutSession,
): Promise<StripeCheckoutWebhookResult> {
  if (!secret || !signature) {
    return {
      status: 400,
      body: { error: "Missing webhook secret or signature" },
    };
  }

  let event: Stripe.Event;
  try {
    event = constructEvent(rawBody, signature, secret);
  } catch {
    return {
      status: 400,
      body: { error: "Invalid signature" },
    };
  }

  if (event.type === "charge.refunded") {
    return logChargeRefunded(event, logPurchase, findCheckoutSession);
  }

  if (event.type !== "checkout.session.completed") {
    return {
      status: 200,
      body: { received: true },
    };
  }

  const session = event.data.object as Stripe.Checkout.Session;
  if (session.payment_status === "paid") {
    const productTier = classifyPaidProductTier(
      session.amount_total,
      session.currency,
    );
    if (productTier && typeof session.amount_total === "number") {
      const loggedAt = new Date().toISOString();
      const logged = await logPurchase({
        loggedAt,
        eventId: event.id,
        sessionId: session.id,
        email: emailFromSession(session),
        amountTotal: session.amount_total,
        currency: session.currency ?? "aud",
        productTier,
        productLabel: PRODUCT_TIER_LABEL[productTier],
        paymentStatus: session.payment_status,
        referralCode: referralCodeFromSession(session),
        createdAt: createdAtFromSession(session.created, loggedAt),
        tester: false,
        refunded: false,
        paymentIntentId: paymentIntentIdFrom(session.payment_intent),
        amountRefunded: null,
      });

      if (!logged.ok) {
        return {
          status: 500,
          body: { error: "Purchase log failed" },
        };
      }

      return {
        status: 200,
        body: { received: true },
      };
    }
  }

  const testerLogged = await logFeedbackTesterRedemption(
    session,
    event.id,
    logPurchase,
    lookup,
  );
  if (testerLogged) {
    return testerLogged;
  }

  return {
    status: 200,
    body: { received: true },
  };
}

async function logFeedbackTesterRedemption(
  session: Stripe.Checkout.Session,
  eventId: string,
  logPurchase: LogPurchase,
  lookup: StripeSessionLookup | undefined,
): Promise<StripeCheckoutWebhookResult | null> {
  let snapshot = checkoutSnapshotFromStripe(session);
  if (feedbackTesterCheckoutNeedsRetrieve(snapshot)) {
    try {
      snapshot = await (lookup ?? createStripeSessionLookup()).retrieve(
        session.id,
      );
    } catch {
      return {
        status: 500,
        body: { error: "Purchase log failed" },
      };
    }
  }

  try {
    snapshot = await withResolvedTesterDiscount(snapshot, lookup);
  } catch {
    return {
      status: 500,
      body: { error: "Purchase log failed" },
    };
  }

  if (!isFeedbackTesterCheckout(snapshot)) {
    return null;
  }

  const loggedAt = new Date().toISOString();
  const logged = await logPurchase({
    loggedAt,
    eventId,
    sessionId: snapshot.id,
    email: emailFromSession(snapshot),
    amountTotal: 0,
    currency: "aud",
    productTier: "standard",
    productLabel: TESTER_PURCHASE_LABEL,
    paymentStatus: snapshot.payment_status ?? "paid",
    referralCode: referralCodeFromSession(session),
    createdAt: createdAtFromSession(session.created ?? snapshot.created, loggedAt),
    tester: true,
    refunded: false,
    paymentIntentId: paymentIntentIdFrom(session.payment_intent),
    amountRefunded: null,
  });

  if (!logged.ok) {
    return {
      status: 500,
      body: { error: "Purchase log failed" },
    };
  }

  return {
    status: 200,
    body: { received: true },
  };
}

async function logChargeRefunded(
  event: Stripe.Event,
  logPurchase: LogPurchase,
  findCheckoutSession: FindCheckoutSession,
): Promise<StripeCheckoutWebhookResult> {
  const charge = event.data.object as Stripe.Charge;
  const amountRefunded = charge.amount_refunded ?? 0;
  if (amountRefunded <= 0 && charge.refunded !== true) {
    return { status: 200, body: { received: true } };
  }

  const paymentIntentId = paymentIntentIdFrom(charge.payment_intent);
  if (!paymentIntentId) {
    return { status: 200, body: { received: true } };
  }

  let session: Stripe.Checkout.Session | null = null;
  try {
    session = await findCheckoutSession(paymentIntentId);
  } catch {
    return { status: 500, body: { error: "Purchase log failed" } };
  }

  const loggedAt = new Date().toISOString();
  const amountTotal = session?.amount_total ?? charge.amount ?? amountRefunded;
  const currency = (session?.currency ?? charge.currency ?? "aud").toLowerCase();
  const snapshot = session ? checkoutSnapshotFromStripe(session) : null;
  const tester =
    (snapshot ? isFeedbackTesterCheckout(snapshot) : false) || amountTotal === 0;
  const productTier = classifyPaidProductTier(amountTotal, currency) ?? "standard";
  const logged = await logPurchase({
    loggedAt,
    eventId: event.id,
    sessionId: session?.id ?? "",
    email: session ? emailFromSession(session) : emailFromCharge(charge),
    amountTotal: typeof amountTotal === "number" ? amountTotal : amountRefunded,
    currency,
    productTier,
    productLabel: tester ? TESTER_PURCHASE_LABEL : PRODUCT_TIER_LABEL[productTier],
    paymentStatus: "refunded",
    referralCode: session ? referralCodeFromSession(session) : null,
    createdAt: createdAtFromSession(session?.created, loggedAt),
    tester,
    refunded: true,
    paymentIntentId,
    amountRefunded,
  });

  if (!logged.ok) {
    return { status: 500, body: { error: "Purchase log failed" } };
  }

  return { status: 200, body: { received: true } };
}

function emailFromCharge(charge: Stripe.Charge): string | null {
  const receipt = charge.receipt_email?.trim();
  if (receipt) return receipt;
  const billing = charge.billing_details?.email?.trim();
  return billing || null;
}

async function defaultFindCheckoutSession(
  paymentIntentId: string,
): Promise<Stripe.Checkout.Session | null> {
  const secretKey = process.env.STRIPE_SECRET_KEY?.trim() ?? "";
  if (!secretKey) return null;
  const stripe = new Stripe(secretKey);
  const listed = await stripe.checkout.sessions.list({
    payment_intent: paymentIntentId,
    limit: 1,
  });
  return listed.data[0] ?? null;
}
