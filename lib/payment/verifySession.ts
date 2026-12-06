import Stripe from "stripe";
import { isCheckoutSessionId } from "./sessionId.ts";

export {
  CHECKOUT_SESSION_ID_PATTERN,
  isCheckoutSessionId,
} from "./sessionId.ts";

/** Paid access is granted for either product tier, in AUD only. */
export const STANDARD_AMOUNT_CENTS = 4700;
export const PREMIUM_AMOUNT_CENTS = 9700;
export const PAID_ACCESS_AMOUNT_CENTS = [
  STANDARD_AMOUNT_CENTS,
  PREMIUM_AMOUNT_CENTS,
] as const;
export const PAID_ACCESS_CURRENCIES = ["aud"] as const;

/** A$47 Money Map. A tester redemption must use this price and product. */
export const STANDARD_PRICE_ID = "price_1UQSCIKGvlehLKyZqZBSvHsx";
export const STANDARD_PRODUCT_ID = "prod_VC9f5Sc2DPpwQ7";

/**
 * 100% off coupon for friend testers of the A$47 Money Map.
 * No other coupon, including other 100% off coupons, grants access.
 */
export const FEEDBACK_TESTER_COUPON_ID = "39cS8kC8";

/** Fields required to see the A$47 line and the applied coupon. */
export const CHECKOUT_SESSION_EXPAND = [
  "line_items",
  "line_items.data.price.product",
  "discounts.promotion_code",
  "total_details.breakdown",
] as const;

export type PaidProductTier = "standard" | "premium";

export function classifyPaidProductTier(
  amountTotal: number | null | undefined,
  currency: string | null | undefined,
): PaidProductTier | null {
  const currencyNorm = currency?.trim().toLowerCase() ?? "";
  if (!(PAID_ACCESS_CURRENCIES as readonly string[]).includes(currencyNorm)) {
    return null;
  }
  if (amountTotal === STANDARD_AMOUNT_CENTS) {
    return "standard";
  }
  if (amountTotal === PREMIUM_AMOUNT_CENTS) {
    return "premium";
  }
  return null;
}

export type VerifiedPayment = {
  sessionId: string;
  email: string | null;
  paidAt: string;
  amountTotal?: number;
};

export type SessionVerificationResult =
  | { ok: true; payment: VerifiedPayment }
  | {
      ok: false;
      reason:
        | "missing"
        | "malformed"
        | "incomplete"
        | "unpaid"
        | "unavailable"
        | "wrong_price";
    };

type CouponRef = string | { id?: string | null } | null;

type PromotionRef =
  | string
  | {
      coupon?: CouponRef;
      promotion?: { coupon?: CouponRef } | null;
    }
  | null;

export type CheckoutSessionDiscount = {
  coupon?: CouponRef;
  promotion_code?: PromotionRef;
};

export type CheckoutSessionSnapshot = {
  id: string;
  status: string | null;
  payment_status: string | null;
  amount_total?: number | null;
  currency?: string | null;
  customer_email?: string | null;
  customer_details?: { email?: string | null } | null;
  created?: number | null;
  discounts?: CheckoutSessionDiscount[] | null;
  line_items?: {
    data?: Array<{
      price?: {
        id?: string | null;
        product?: string | { id?: string | null } | null;
      } | null;
    }> | null;
    has_more?: boolean;
  } | null;
  total_details?: {
    breakdown?: {
      discounts?: Array<{
        discount?: {
          coupon?: CouponRef;
          source?: { coupon?: CouponRef } | null;
          promotion_code?: PromotionRef;
        } | null;
      }> | null;
    } | null;
  } | null;
};

export type StripeSessionLookup = {
  retrieve(sessionId: string): Promise<CheckoutSessionSnapshot>;
};

export function createStripeSessionLookup(
  env: NodeJS.ProcessEnv = process.env,
): StripeSessionLookup {
  const secretKey = env.STRIPE_SECRET_KEY?.trim() ?? "";
  if (!secretKey) {
    return {
      async retrieve() {
        throw new Error("STRIPE_SECRET_KEY is not configured");
      },
    };
  }

  const stripe = new Stripe(secretKey);

  return {
    async retrieve(sessionId: string) {
      const session = await stripe.checkout.sessions.retrieve(sessionId, {
        expand: [...CHECKOUT_SESSION_EXPAND],
      });
      if (env.NODE_ENV === "production" && !session.livemode) {
        throw new Error("Live paid access requires a live Stripe checkout");
      }
      return checkoutSnapshotFromStripe(session);
    },
  };
}

function legacyDiscountCoupon(
  discount: object,
): string | Stripe.Coupon | null | undefined {
  if (!("coupon" in discount)) {
    return undefined;
  }
  return (discount as { coupon?: string | Stripe.Coupon | null }).coupon;
}

export function checkoutSnapshotFromStripe(
  session: Stripe.Checkout.Session,
): CheckoutSessionSnapshot {
  return {
    id: session.id,
    status: session.status,
    payment_status: session.payment_status,
    amount_total: session.amount_total,
    currency: session.currency,
    customer_email: session.customer_email,
    customer_details: session.customer_details
      ? { email: session.customer_details.email }
      : null,
    created: session.created,
    discounts:
      session.discounts?.map((discount) => ({
        coupon: discount.coupon,
        promotion_code: discount.promotion_code,
      })) ?? null,
    line_items: session.line_items
      ? {
          has_more: session.line_items.has_more,
          data: session.line_items.data.map((item) => ({
            price: item.price
              ? {
                  id: item.price.id,
                  product:
                    typeof item.price.product === "string"
                      ? item.price.product
                      : { id: item.price.product.id },
                }
              : null,
          })),
        }
      : null,
    total_details: session.total_details
      ? {
          breakdown: session.total_details.breakdown
            ? {
                discounts: session.total_details.breakdown.discounts.map(
                  (entry) => ({
                    discount: {
                      coupon: legacyDiscountCoupon(entry.discount),
                      source: entry.discount.source
                        ? { coupon: entry.discount.source.coupon }
                        : null,
                      promotion_code: entry.discount.promotion_code,
                    },
                  }),
                ),
              }
            : null,
        }
      : null,
  };
}

function emailFromSession(session: CheckoutSessionSnapshot): string | null {
  const detailsEmail = session.customer_details?.email?.trim();
  if (detailsEmail) {
    return detailsEmail;
  }

  const customerEmail = session.customer_email?.trim();
  return customerEmail || null;
}

function paidAtFromSession(session: CheckoutSessionSnapshot): string {
  if (typeof session.created === "number" && session.created > 0) {
    return new Date(session.created * 1000).toISOString();
  }

  return new Date().toISOString();
}

export function isExpectedPaidPrice(session: CheckoutSessionSnapshot): boolean {
  return (
    classifyPaidProductTier(session.amount_total, session.currency) !== null
  );
}

type DiscountEntry = {
  coupon?: CouponRef;
  sourceCoupon?: CouponRef;
  promotionCode?: PromotionRef;
};

function isAud(currency: string | null | undefined): boolean {
  return currency?.trim().toLowerCase() === "aud";
}

function couponId(value: CouponRef | undefined): string | null {
  if (typeof value === "string") {
    const id = value.trim();
    return id || null;
  }
  if (value && typeof value.id === "string") {
    const id = value.id.trim();
    return id || null;
  }
  return null;
}

function productId(
  product: string | { id?: string | null } | null | undefined,
): string | null {
  if (typeof product === "string") {
    const id = product.trim();
    return id || null;
  }
  if (product && typeof product.id === "string") {
    const id = product.id.trim();
    return id || null;
  }
  return null;
}

function couponIdsFromEntry(entry: DiscountEntry): string[] {
  const ids: string[] = [];
  const direct = couponId(entry.coupon);
  if (direct) {
    ids.push(direct);
  }
  const source = couponId(entry.sourceCoupon);
  if (source) {
    ids.push(source);
  }
  const promo = entry.promotionCode;
  if (promo && typeof promo === "object") {
    const fromPromotion = couponId(promo.promotion?.coupon);
    const fromLegacy = couponId(promo.coupon);
    if (fromPromotion) {
      ids.push(fromPromotion);
    }
    if (fromLegacy && fromLegacy !== fromPromotion) {
      ids.push(fromLegacy);
    }
  }
  return ids;
}

function entryIsTesterCoupon(entry: DiscountEntry): boolean {
  const ids = couponIdsFromEntry(entry);
  return (
    ids.length > 0 && ids.every((id) => id === FEEDBACK_TESTER_COUPON_ID)
  );
}

function attachedEntries(
  session: CheckoutSessionSnapshot,
): DiscountEntry[] | null {
  if (!Array.isArray(session.discounts)) {
    return null;
  }
  return session.discounts.map((discount) => ({
    coupon: discount.coupon,
    promotionCode: discount.promotion_code,
  }));
}

function appliedEntries(
  session: CheckoutSessionSnapshot,
): DiscountEntry[] | null {
  const discounts = session.total_details?.breakdown?.discounts;
  if (!Array.isArray(discounts)) {
    return null;
  }
  return discounts.map((entry) => ({
    coupon: entry.discount?.coupon,
    sourceCoupon: entry.discount?.source?.coupon,
    promotionCode: entry.discount?.promotion_code,
  }));
}

function hasOnlyFeedbackTesterCoupon(
  session: CheckoutSessionSnapshot,
): boolean {
  const attached = attachedEntries(session);
  const applied = appliedEntries(session);
  if (!attached && !applied) {
    return false;
  }

  if (applied) {
    if (applied.length === 0 || !applied.every(entryIsTesterCoupon)) {
      return false;
    }
    if (
      attached &&
      attached.length > 0 &&
      !attached.every(entryIsTesterCoupon)
    ) {
      return false;
    }
    return true;
  }

  return Boolean(
    attached && attached.length > 0 && attached.every(entryIsTesterCoupon),
  );
}

function isStandardMoneyMapLine(session: CheckoutSessionSnapshot): boolean {
  const items = session.line_items?.data;
  if (!items || items.length !== 1 || session.line_items?.has_more) {
    return false;
  }
  const price = items[0]?.price;
  if (!price || price.id !== STANDARD_PRICE_ID) {
    return false;
  }
  return productId(price.product) === STANDARD_PRODUCT_ID;
}

/**
 * Completed A$0 checkout of the A$47 Money Map with coupon 39cS8kC8.
 * This is standard-tier access. It is never the A$97 Premium amount.
 */
export function isFeedbackTesterCheckout(
  session: CheckoutSessionSnapshot,
): boolean {
  return (
    session.status === "complete" &&
    session.payment_status === "no_payment_required" &&
    session.amount_total === 0 &&
    isAud(session.currency) &&
    isStandardMoneyMapLine(session) &&
    hasOnlyFeedbackTesterCoupon(session)
  );
}

/**
 * A zero-AUD no-payment session whose line or coupon is not on the payload yet.
 * A resolved foreign coupon or a different price does not need another retrieve.
 */
export function feedbackTesterCheckoutNeedsRetrieve(
  session: CheckoutSessionSnapshot,
): boolean {
  if (session.status !== "complete") {
    return false;
  }
  if (session.payment_status !== "no_payment_required") {
    return false;
  }
  if (session.amount_total !== 0 || !isAud(session.currency)) {
    return false;
  }
  if (isFeedbackTesterCheckout(session)) {
    return false;
  }

  const items = session.line_items?.data;
  if (!Array.isArray(items) || session.line_items?.has_more) {
    return true;
  }

  const attached = attachedEntries(session);
  const applied = appliedEntries(session);
  if (!attached && !applied) {
    return true;
  }
  const entries = [...(attached ?? []), ...(applied ?? [])];
  if (
    entries.length === 0 ||
    entries.some((entry) => couponIdsFromEntry(entry).length === 0)
  ) {
    return true;
  }
  return false;
}

function isZeroAudStandardLine(session: CheckoutSessionSnapshot): boolean {
  return (
    session.amount_total === 0 &&
    isAud(session.currency) &&
    isStandardMoneyMapLine(session)
  );
}

function acceptedPayment(
  session: CheckoutSessionSnapshot,
): SessionVerificationResult {
  return {
    ok: true,
    payment: {
      sessionId: session.id,
      email: emailFromSession(session),
      paidAt: paidAtFromSession(session),
      amountTotal: session.amount_total ?? undefined,
    },
  };
}

export async function verifyPaidCheckoutSession(
  sessionId: string | null | undefined,
  lookup: StripeSessionLookup = createStripeSessionLookup(),
): Promise<SessionVerificationResult> {
  if (sessionId == null || sessionId.trim() === "") {
    return { ok: false, reason: "missing" };
  }

  if (!isCheckoutSessionId(sessionId)) {
    return { ok: false, reason: "malformed" };
  }

  let session: CheckoutSessionSnapshot;
  try {
    session = await lookup.retrieve(sessionId);
  } catch {
    return { ok: false, reason: "unavailable" };
  }

  if (session.status !== "complete") {
    return { ok: false, reason: "incomplete" };
  }

  if (session.payment_status === "paid" && isExpectedPaidPrice(session)) {
    return acceptedPayment(session);
  }

  if (isFeedbackTesterCheckout(session)) {
    return acceptedPayment(session);
  }

  if (session.payment_status !== "paid") {
    if (
      session.payment_status === "no_payment_required" &&
      !isZeroAudStandardLine(session)
    ) {
      return { ok: false, reason: "wrong_price" };
    }
    return { ok: false, reason: "unpaid" };
  }

  return { ok: false, reason: "wrong_price" };
}
