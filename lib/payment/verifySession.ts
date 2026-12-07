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

/**
 * Fields required to see the A$47 line and the applied coupon.
 * `total_details.breakdown` is where coupon 39cS8kC8 shows up when
 * `discounts[].coupon` is null and `discounts[].promotion_code` is only an id.
 */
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
      quantity?: number | null;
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

/** Promotion code retrieved when the checkout session only stored its id. */
export type PromotionCodeSnapshot = {
  id: string;
  code?: string | null;
  /** Legacy promotion-code payload. Current responses use `promotion.coupon`. */
  coupon?: CouponRef;
  promotion?: { coupon?: CouponRef } | null;
};

export type StripeSessionLookup = {
  retrieve(sessionId: string): Promise<CheckoutSessionSnapshot>;
  /**
   * Loads a promotion code so its coupon can be read. Used only when the
   * session discount has not already resolved to a coupon id.
   */
  retrievePromotionCode?(
    promotionCodeId: string,
  ): Promise<PromotionCodeSnapshot>;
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
    async retrievePromotionCode(promotionCodeId: string) {
      const promotionCode =
        await stripe.promotionCodes.retrieve(promotionCodeId);
      if (env.NODE_ENV === "production" && !promotionCode.livemode) {
        throw new Error(
          "Live paid access requires a live Stripe promotion code",
        );
      }
      return {
        id: promotionCode.id,
        code: promotionCode.code,
        coupon: legacyDiscountCoupon(promotionCode) ?? null,
        promotion: promotionCode.promotion
          ? { coupon: promotionCode.promotion.coupon }
          : null,
      };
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
            quantity: item.quantity,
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

function isStandardMoneyMapLine(session: CheckoutSessionSnapshot): boolean {
  const items = session.line_items?.data;
  if (!items || items.length !== 1 || session.line_items?.has_more) {
    return false;
  }
  const item = items[0];
  if (!item || item.quantity !== 1) {
    return false;
  }
  const price = item.price;
  if (!price || price.id !== STANDARD_PRICE_ID) {
    return false;
  }
  return productId(price.product) === STANDARD_PRODUCT_ID;
}

/**
 * Payment-mode Checkout reports a 100% promotion code as paid with
 * amount_total 0. Older sessions used no_payment_required. Both are in
 * scope; every other status is not.
 */
function isTesterPaymentStatus(status: string | null | undefined): boolean {
  return status === "paid" || status === "no_payment_required";
}

function isZeroAmountAudCandidate(session: CheckoutSessionSnapshot): boolean {
  return (
    session.status === "complete" &&
    isTesterPaymentStatus(session.payment_status) &&
    session.amount_total === 0 &&
    isAud(session.currency)
  );
}

function uniqueCouponIds(entries: DiscountEntry[]): string[] {
  return [...new Set(entries.flatMap((entry) => couponIdsFromEntry(entry)))];
}

/**
 * Exactly one discount, and every coupon id on it is 39cS8kC8.
 * `discounts[]` and `total_details.breakdown` describe that same discount.
 * An unresolved promotion-code id is not a second coupon.
 */
function hasOnlyFeedbackTesterCoupon(
  session: CheckoutSessionSnapshot,
): boolean {
  const attached = attachedEntries(session);
  const applied = appliedEntries(session);
  if (!attached && !applied) {
    return false;
  }
  if (applied && applied.length === 0) {
    return false;
  }
  if (attached && attached.length === 0 && !applied) {
    return false;
  }

  const primary = applied && applied.length > 0 ? applied : attached;
  if (!primary || primary.length !== 1) {
    return false;
  }
  if (
    applied &&
    applied.length > 0 &&
    attached &&
    attached.length > 0 &&
    attached.length !== applied.length
  ) {
    return false;
  }

  const ids = uniqueCouponIds([...(applied ?? []), ...(attached ?? [])]);
  if (ids.length !== 1 || ids[0] !== FEEDBACK_TESTER_COUPON_ID) {
    return false;
  }
  // One discount can show up on both lists. Two promotion-code ids cannot.
  if (unresolvedPromotionCodeIds(session).length > 1) {
    return false;
  }
  const primaryEntry = primary[0];
  return primaryEntry != null && couponIdsFromEntry(primaryEntry).length > 0;
}

function unresolvedPromotionCodeIds(
  session: CheckoutSessionSnapshot,
): string[] {
  const ids = new Set<string>();
  const collect = (value: PromotionRef | undefined) => {
    if (typeof value !== "string") {
      return;
    }
    const id = value.trim();
    if (id) {
      ids.add(id);
    }
  };
  for (const discount of session.discounts ?? []) {
    collect(discount.promotion_code);
  }
  for (const entry of session.total_details?.breakdown?.discounts ?? []) {
    collect(entry.discount?.promotion_code);
  }
  return [...ids];
}

function promotionRefFromCode(
  promo: PromotionCodeSnapshot,
): Exclude<PromotionRef, string | null> {
  return {
    coupon: promo.coupon ?? null,
    promotion: promo.promotion ? { coupon: promo.promotion.coupon } : null,
  };
}

function applyRetrievedPromotionCode(
  session: CheckoutSessionSnapshot,
  promotionCodeId: string,
  promo: PromotionCodeSnapshot,
): CheckoutSessionSnapshot {
  const resolved = promotionRefFromCode(promo);
  const breakdown = session.total_details?.breakdown;
  return {
    ...session,
    discounts: session.discounts
      ? session.discounts.map((discount) =>
          discount.promotion_code === promotionCodeId
            ? { ...discount, promotion_code: resolved }
            : discount,
        )
      : session.discounts,
    total_details: session.total_details
      ? {
          ...session.total_details,
          breakdown: breakdown
            ? {
                ...breakdown,
                discounts: breakdown.discounts?.map((entry) =>
                  entry.discount?.promotion_code === promotionCodeId
                    ? {
                        ...entry,
                        discount: {
                          ...entry.discount,
                          promotion_code: resolved,
                        },
                      }
                    : entry,
                ),
              }
            : breakdown,
        }
      : session.total_details,
  };
}

/**
 * Resolves a promotion-code id to its coupon when the breakdown does not
 * already name one. Reads the current `promotion.coupon` shape and the
 * legacy `coupon` field. No-ops when the session is already decided.
 */
export async function withResolvedTesterDiscount(
  session: CheckoutSessionSnapshot,
  lookup?: StripeSessionLookup,
): Promise<CheckoutSessionSnapshot> {
  if (!isZeroAmountAudCandidate(session) || isFeedbackTesterCheckout(session)) {
    return session;
  }
  if (!isStandardMoneyMapLine(session)) {
    return session;
  }

  const attached = attachedEntries(session);
  const applied = appliedEntries(session);
  const present = [attached, applied].filter(
    (list): list is DiscountEntry[] => Array.isArray(list),
  );
  if (present.length === 0 || present.some((list) => list.length !== 1)) {
    return session;
  }
  const knownIds: DiscountEntry[] = [];
  for (const list of present) {
    knownIds.push(...list);
  }
  if (uniqueCouponIds(knownIds).some((id) => id !== FEEDBACK_TESTER_COUPON_ID)) {
    return session;
  }

  const promotionCodeIds = unresolvedPromotionCodeIds(session);
  const promotionCodeId = promotionCodeIds[0];
  if (promotionCodeIds.length !== 1 || !promotionCodeId) {
    return session;
  }
  if (lookup && !lookup.retrievePromotionCode) {
    return session;
  }

  const promotionLookup = lookup ?? createStripeSessionLookup();
  if (!promotionLookup.retrievePromotionCode) {
    return session;
  }
  const promo = await promotionLookup.retrievePromotionCode(promotionCodeId);
  return applyRetrievedPromotionCode(session, promotionCodeId, promo);
}

/**
 * Completed A$0 checkout of the single A$47 Money Map line with only coupon
 * 39cS8kC8. Standard tier only — never the A$97 Premium amount.
 */
export function isFeedbackTesterCheckout(
  session: CheckoutSessionSnapshot,
): boolean {
  return (
    isZeroAmountAudCandidate(session) &&
    isStandardMoneyMapLine(session) &&
    hasOnlyFeedbackTesterCoupon(session)
  );
}

/**
 * A completed A$0 AUD session whose line or coupon is not on the payload yet.
 * Paid and no_payment_required are both candidates. A resolved foreign coupon
 * or a different price does not need another retrieve.
 */
export function feedbackTesterCheckoutNeedsRetrieve(
  session: CheckoutSessionSnapshot,
): boolean {
  if (!isZeroAmountAudCandidate(session)) {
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

  // A$47 and A$97 paid sessions never consult the tester coupon.
  if (session.payment_status === "paid" && isExpectedPaidPrice(session)) {
    return acceptedPayment(session);
  }

  let resolved = session;
  try {
    resolved = await withResolvedTesterDiscount(session, lookup);
  } catch {
    return { ok: false, reason: "unavailable" };
  }

  if (isFeedbackTesterCheckout(resolved)) {
    return acceptedPayment(resolved);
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
