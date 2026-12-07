import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import Stripe from "stripe";
import {
  STRIPE_CHECKOUT_WEBHOOK_API_VERSION,
  handleCheckoutSessionWebhook,
} from "./checkoutWebhook.ts";
import type { PurchaseLogRecord } from "../sheets/logPurchase.ts";
import type { CheckoutSessionSnapshot } from "./verifySession.ts";

const SECRET = "whsec_test_secret";

function signedPayload(session: Record<string, unknown>, type = "checkout.session.completed") {
  const payload = JSON.stringify({
    id: "evt_test_checkout_1",
    object: "event",
    type,
    data: { object: session },
  });
  const signature = Stripe.webhooks.generateTestHeaderString({
    payload,
    secret: SECRET,
  });
  return { payload, signature };
}

test("checkout webhook API version is 2026-07-29.dahlia", () => {
  assert.equal(STRIPE_CHECKOUT_WEBHOOK_API_VERSION, "2026-07-29.dahlia");
});

test("pages webhook route verifies Stripe-Signature and never issues the access cookie", () => {
  const route = readFileSync(
    fileURLToPath(new URL("../../pages/api/webhooks/stripe.ts", import.meta.url)),
    "utf8",
  );
  assert.match(route, /bodyParser:\s*false/);
  assert.match(route, /stripe-signature/);
  assert.match(route, /STRIPE_WEBHOOK_SECRET/);
  assert.match(route, /2026-07-29\.dahlia/);
  assert.doesNotMatch(route, /issueAccessCookieValue|ACCESS_COOKIE_NAME|cookies\.set/);
});

test("checkout webhook rejects an invalid signature", async () => {
  const result = await handleCheckoutSessionWebhook(
    JSON.stringify({ type: "checkout.session.completed" }),
    "t=1,v1=deadbeef",
    SECRET,
  );
  assert.equal(result.status, 400);
  assert.equal(result.body.error, "Invalid signature");
});

test("checkout webhook logs an A$47 Standard purchase", async () => {
  const { payload, signature } = signedPayload({
    id: "cs_test_standard19",
    object: "checkout.session",
    amount_total: 4700,
    currency: "aud",
    payment_status: "paid",
    customer_email: "standard@example.test",
  });
  const logged: PurchaseLogRecord[] = [];

  const result = await handleCheckoutSessionWebhook(
    payload,
    signature,
    SECRET,
    async (record) => {
      logged.push(record);
      return { ok: true };
    },
  );

  assert.equal(result.status, 200);
  assert.equal(logged.length, 1);
  assert.equal(logged[0]?.productTier, "standard");
  assert.equal(logged[0]?.productLabel, "A$47 Standard");
  assert.equal(logged[0]?.sessionId, "cs_test_standard19");
  assert.equal(logged[0]?.referralCode, null);
  assert.equal(logged[0]?.tester, false);
  assert.equal(logged[0]?.refunded, false);
  assert.equal(logged[0]?.amountRefunded, null);
  assert.match(logged[0]?.createdAt ?? "", /^\d{4}-\d{2}-\d{2}T/);
});

test("checkout webhook logs an A$97 Premium purchase", async () => {
  const { payload, signature } = signedPayload({
    id: "cs_test_premium49",
    object: "checkout.session",
    amount_total: 9700,
    currency: "aud",
    payment_status: "paid",
    customer_details: { email: "premium@example.test" },
  });
  const logged: PurchaseLogRecord[] = [];

  const result = await handleCheckoutSessionWebhook(
    payload,
    signature,
    SECRET,
    async (record) => {
      logged.push(record);
      return { ok: true };
    },
  );

  assert.equal(result.status, 200);
  assert.equal(logged.length, 1);
  assert.equal(logged[0]?.productTier, "premium");
  assert.equal(logged[0]?.productLabel, "A$97 Premium");
  assert.equal(logged[0]?.email, "premium@example.test");
  assert.equal(logged[0]?.tester, false);
  assert.equal(logged[0]?.referralCode, null);
});

test("checkout webhook does not log unpaid or unknown-amount sessions", async () => {
  const unpaid = signedPayload({
    id: "cs_test_unpaid",
    object: "checkout.session",
    amount_total: 9700,
    currency: "aud",
    payment_status: "unpaid",
  });
  const unknown = signedPayload({
    id: "cs_test_other",
    object: "checkout.session",
    amount_total: 1200,
    currency: "aud",
    payment_status: "paid",
  });
  let calls = 0;
  const log = async () => {
    calls += 1;
    return { ok: true as const };
  };

  const unpaidResult = await handleCheckoutSessionWebhook(
    unpaid.payload,
    unpaid.signature,
    SECRET,
    log,
  );
  const unknownResult = await handleCheckoutSessionWebhook(
    unknown.payload,
    unknown.signature,
    SECRET,
    log,
  );

  assert.equal(unpaidResult.status, 200);
  assert.equal(unknownResult.status, 200);
  assert.equal(calls, 0);
});

function testerSnapshot(
  overrides: Partial<CheckoutSessionSnapshot> = {},
): CheckoutSessionSnapshot {
  return {
    id: "cs_test_feedback47",
    status: "complete",
    payment_status: "no_payment_required",
    amount_total: 0,
    currency: "aud",
    customer_email: "tester@example.test",
    discounts: [{ coupon: "39cS8kC8" }],
    line_items: {
      has_more: false,
      data: [
        {
          quantity: 1,
          price: {
            id: "price_1UQSCIKGvlehLKyZqZBSvHsx",
            product: "prod_VC9f5Sc2DPpwQ7",
          },
        },
      ],
    },
    ...overrides,
  };
}

test("checkout webhook logs a FEEDBACK47 redemption as tester/A$0 standard", async () => {
  const { payload, signature } = signedPayload({
    id: "cs_test_feedback47",
    object: "checkout.session",
    status: "complete",
    amount_total: 0,
    currency: "aud",
    payment_status: "no_payment_required",
    customer_email: "tester@example.test",
    discounts: [
      { coupon: "39cS8kC8", promotion_code: "promo_1UjiAhKGvlehLKyZ409RUHsp" },
    ],
  });
  const logged: PurchaseLogRecord[] = [];
  let retrieved = 0;

  const result = await handleCheckoutSessionWebhook(
    payload,
    signature,
    SECRET,
    async (record) => {
      logged.push(record);
      return { ok: true };
    },
    undefined,
    {
      async retrieve() {
        retrieved += 1;
        return testerSnapshot();
      },
    },
  );

  assert.equal(result.status, 200);
  assert.equal(retrieved, 1);
  assert.equal(logged.length, 1);
  assert.equal(logged[0]?.productTier, "standard");
  assert.equal(logged[0]?.productLabel, "tester/A$0");
  assert.equal(logged[0]?.amountTotal, 0);
  assert.equal(logged[0]?.currency, "aud");
  assert.equal(logged[0]?.paymentStatus, "no_payment_required");
  assert.equal(logged[0]?.email, "tester@example.test");
  assert.equal(logged[0]?.tester, true);
  assert.equal(logged[0]?.refunded, false);
  assert.equal(logged[0]?.referralCode, null);
  assert.notEqual(logged[0]?.productTier, "premium");
});

test("checkout webhook does not log other $0 coupons or a discount-free session", async () => {
  const other = signedPayload({
    id: "cs_test_comp100",
    object: "checkout.session",
    status: "complete",
    amount_total: 0,
    currency: "aud",
    payment_status: "no_payment_required",
    discounts: [{ coupon: "COMP-100" }],
  });
  const none = signedPayload({
    id: "cs_test_free",
    object: "checkout.session",
    status: "complete",
    amount_total: 0,
    currency: "aud",
    payment_status: "no_payment_required",
  });
  let calls = 0;
  const log = async () => {
    calls += 1;
    return { ok: true as const };
  };

  const otherResult = await handleCheckoutSessionWebhook(
    other.payload,
    other.signature,
    SECRET,
    log,
    undefined,
    {
      async retrieve() {
        return testerSnapshot({ discounts: [{ coupon: "COMP-100" }] });
      },
    },
  );
  const noneResult = await handleCheckoutSessionWebhook(
    none.payload,
    none.signature,
    SECRET,
    log,
    undefined,
    {
      async retrieve() {
        return testerSnapshot({ discounts: null, line_items: { data: [] } });
      },
    },
  );

  assert.equal(otherResult.status, 200);
  assert.equal(noneResult.status, 200);
  assert.equal(calls, 0);
});

const FEEDBACK_PROMOTION_CODE_ID = "promo_1UjiAhKGvlehLKyZ409RUHsp";

function livePaidFeedbackSession(
  overrides: Partial<CheckoutSessionSnapshot> = {},
): CheckoutSessionSnapshot {
  return testerSnapshot({
    id: "cs_live_feedback47",
    payment_status: "paid",
    customer_email: "tester@example.test",
    discounts: [
      { coupon: null, promotion_code: FEEDBACK_PROMOTION_CODE_ID },
    ],
    total_details: {
      breakdown: {
        discounts: [
          {
            discount: {
              coupon: null,
              source: { coupon: "39cS8kC8" },
              promotion_code: FEEDBACK_PROMOTION_CODE_ID,
            },
          },
        ],
      },
    },
    ...overrides,
  });
}

test("checkout webhook logs a paid FEEDBACK47 A$0 session as tester/A$0", async () => {
  const { payload, signature } = signedPayload({
    id: "cs_live_feedback47",
    object: "checkout.session",
    status: "complete",
    mode: "payment",
    amount_subtotal: 4700,
    amount_total: 0,
    currency: "aud",
    payment_status: "paid",
    payment_link: "plink_1UQSMnKGvlehLKyZL0xCaAqy",
    customer_email: "tester@example.test",
    discounts: [
      { coupon: null, promotion_code: FEEDBACK_PROMOTION_CODE_ID },
    ],
  });
  const logged: PurchaseLogRecord[] = [];
  let retrieved = 0;
  let promotionLookups = 0;

  const result = await handleCheckoutSessionWebhook(
    payload,
    signature,
    SECRET,
    async (record) => {
      logged.push(record);
      return { ok: true };
    },
    undefined,
    {
      async retrieve() {
        retrieved += 1;
        return livePaidFeedbackSession();
      },
      async retrievePromotionCode() {
        promotionLookups += 1;
        throw new Error("breakdown already names the coupon");
      },
    },
  );

  assert.equal(result.status, 200);
  assert.equal(retrieved, 1);
  assert.equal(promotionLookups, 0);
  assert.equal(logged.length, 1);
  assert.equal(logged[0]?.productTier, "standard");
  assert.equal(logged[0]?.productLabel, "tester/A$0");
  assert.equal(logged[0]?.amountTotal, 0);
  assert.equal(logged[0]?.currency, "aud");
  assert.equal(logged[0]?.paymentStatus, "paid");
  assert.equal(logged[0]?.email, "tester@example.test");
  assert.notEqual(logged[0]?.productLabel, "A$47 Standard");
  assert.notEqual(logged[0]?.productTier, "premium");
});

test("checkout webhook resolves FEEDBACK47 by retrieving the promotion code", async () => {
  const { payload, signature } = signedPayload({
    id: "cs_live_feedback47",
    object: "checkout.session",
    status: "complete",
    amount_total: 0,
    currency: "aud",
    payment_status: "paid",
    discounts: [
      { coupon: null, promotion_code: FEEDBACK_PROMOTION_CODE_ID },
    ],
    line_items: {
      object: "list",
      has_more: false,
      data: [
        {
          quantity: 1,
          price: {
            id: "price_1UQSCIKGvlehLKyZqZBSvHsx",
            product: "prod_VC9f5Sc2DPpwQ7",
          },
        },
      ],
    },
  });
  const logged: PurchaseLogRecord[] = [];
  let retrievedSessions = 0;

  const result = await handleCheckoutSessionWebhook(
    payload,
    signature,
    SECRET,
    async (record) => {
      logged.push(record);
      return { ok: true };
    },
    undefined,
    {
      async retrieve() {
        retrievedSessions += 1;
        return livePaidFeedbackSession({ total_details: null });
      },
      async retrievePromotionCode(id) {
        assert.equal(id, FEEDBACK_PROMOTION_CODE_ID);
        return {
          id,
          code: "FEEDBACK47",
          coupon: "39cS8kC8",
          promotion: { coupon: { id: "39cS8kC8" } },
        };
      },
    },
  );

  assert.equal(result.status, 200);
  assert.equal(logged.length, 1);
  assert.equal(logged[0]?.productLabel, "tester/A$0");
  assert.equal(logged[0]?.paymentStatus, "paid");
  assert.equal(retrievedSessions, 1);
});

test("checkout webhook does not log other paid A$0 sessions", async () => {
  const otherCoupon = signedPayload({
    id: "cs_live_comp100",
    object: "checkout.session",
    status: "complete",
    amount_total: 0,
    currency: "aud",
    payment_status: "paid",
    discounts: [{ coupon: "COMP-100" }],
  });
  const wrongPrice = signedPayload({
    id: "cs_live_wrongprice",
    object: "checkout.session",
    status: "complete",
    amount_total: 0,
    currency: "aud",
    payment_status: "paid",
  });
  let calls = 0;
  const log = async () => {
    calls += 1;
    return { ok: true as const };
  };

  const otherResult = await handleCheckoutSessionWebhook(
    otherCoupon.payload,
    otherCoupon.signature,
    SECRET,
    log,
    undefined,
    {
      async retrieve() {
        return livePaidFeedbackSession({
          id: "cs_live_comp100",
          discounts: [{ coupon: "COMP-100" }],
          total_details: {
            breakdown: {
              discounts: [{ discount: { source: { coupon: "COMP-100" } } }],
            },
          },
        });
      },
    },
  );
  const wrongPriceResult = await handleCheckoutSessionWebhook(
    wrongPrice.payload,
    wrongPrice.signature,
    SECRET,
    log,
    undefined,
    {
      async retrieve() {
        return livePaidFeedbackSession({
          id: "cs_live_wrongprice",
          line_items: {
            data: [
              {
                quantity: 1,
                price: { id: "price_other", product: "prod_other" },
              },
            ],
          },
        });
      },
    },
  );

  assert.equal(otherResult.status, 200);
  assert.equal(wrongPriceResult.status, 200);
  assert.equal(calls, 0);
});

test("checkout webhook still logs a paid A$47 session as standard when a coupon is present", async () => {
  const { payload, signature } = signedPayload({
    id: "cs_test_standard19",
    object: "checkout.session",
    status: "complete",
    amount_total: 4700,
    currency: "aud",
    payment_status: "paid",
    customer_email: "standard@example.test",
    discounts: [
      { coupon: "39cS8kC8", promotion_code: FEEDBACK_PROMOTION_CODE_ID },
    ],
  });
  const logged: PurchaseLogRecord[] = [];
  let retrieved = 0;

  const result = await handleCheckoutSessionWebhook(
    payload,
    signature,
    SECRET,
    async (record) => {
      logged.push(record);
      return { ok: true };
    },
    undefined,
    {
      async retrieve() {
        retrieved += 1;
        return livePaidFeedbackSession();
      },
    },
  );

  assert.equal(result.status, 200);
  assert.equal(retrieved, 0);
  assert.equal(logged.length, 1);
  assert.equal(logged[0]?.productLabel, "A$47 Standard");
  assert.equal(logged[0]?.amountTotal, 4700);
  assert.equal(logged[0]?.paymentStatus, "paid");
});

test("checkout webhook returns 500 when the promotion code cannot be loaded", async () => {
  const { payload, signature } = signedPayload({
    id: "cs_live_feedback47",
    object: "checkout.session",
    status: "complete",
    amount_total: 0,
    currency: "aud",
    payment_status: "paid",
    discounts: [
      { coupon: null, promotion_code: FEEDBACK_PROMOTION_CODE_ID },
    ],
  });

  const result = await handleCheckoutSessionWebhook(
    payload,
    signature,
    SECRET,
    async () => ({ ok: true }),
    undefined,
    {
      async retrieve() {
        return livePaidFeedbackSession({ total_details: null });
      },
      async retrievePromotionCode() {
        throw new Error("stripe down");
      },
    },
  );

  assert.equal(result.status, 500);
  assert.equal(result.body.error, "Purchase log failed");
});

test("checkout webhook returns 500 when the Google Sheets log fails", async () => {
  const { payload, signature } = signedPayload({
    id: "cs_test_premium49",
    object: "checkout.session",
    amount_total: 9700,
    currency: "aud",
    payment_status: "paid",
  });

  const result = await handleCheckoutSessionWebhook(
    payload,
    signature,
    SECRET,
    async () => ({ ok: false, reason: "sheets_rejected" }),
  );

  assert.equal(result.status, 500);
});

test("checkout webhook stores a valid client_reference_id with the sale", async () => {
  const created = 1_762_000_000;
  const { payload, signature } = signedPayload({
    id: "cs_test_referred",
    object: "checkout.session",
    amount_total: 4700,
    currency: "aud",
    payment_status: "paid",
    created,
    client_reference_id: "Amy",
    payment_intent: "pi_test_referred",
    customer_email: "buyer@example.test",
  });
  const logged: PurchaseLogRecord[] = [];

  const result = await handleCheckoutSessionWebhook(
    payload,
    signature,
    SECRET,
    async (record) => {
      logged.push(record);
      return { ok: true };
    },
  );

  assert.equal(result.status, 200);
  assert.equal(logged[0]?.referralCode, "amy");
  assert.equal(logged[0]?.amountTotal, 4700);
  assert.equal(logged[0]?.currency, "aud");
  assert.equal(logged[0]?.sessionId, "cs_test_referred");
  assert.equal(logged[0]?.createdAt, new Date(created * 1000).toISOString());
  assert.equal(logged[0]?.paymentIntentId, "pi_test_referred");
  assert.equal(logged[0]?.tester, false);
  assert.equal(logged[0]?.refunded, false);
});

test("checkout webhook stores a valid client_reference_id on an A$97 Premium sale", async () => {
  const { payload, signature } = signedPayload({
    id: "cs_test_referred_premium",
    object: "checkout.session",
    amount_total: 9700,
    currency: "aud",
    payment_status: "paid",
    created: 1_762_000_000,
    client_reference_id: "Amy",
    payment_intent: "pi_test_referred_premium",
    customer_email: "buyer@example.test",
  });
  const logged: PurchaseLogRecord[] = [];

  const result = await handleCheckoutSessionWebhook(
    payload,
    signature,
    SECRET,
    async (record) => {
      logged.push(record);
      return { ok: true };
    },
  );

  assert.equal(result.status, 200);
  assert.equal(logged[0]?.referralCode, "amy");
  assert.equal(logged[0]?.productTier, "premium");
  assert.equal(logged[0]?.productLabel, "A$97 Premium");
  assert.equal(logged[0]?.amountTotal, 9700);
});

test("checkout webhook drops an invalid client_reference_id", async () => {
  const { payload, signature } = signedPayload({
    id: "cs_test_badref",
    object: "checkout.session",
    amount_total: 4700,
    currency: "aud",
    payment_status: "paid",
    client_reference_id: "Amy Smith",
  });
  const logged: PurchaseLogRecord[] = [];

  await handleCheckoutSessionWebhook(
    payload,
    signature,
    SECRET,
    async (record) => {
      logged.push(record);
      return { ok: true };
    },
  );

  assert.equal(logged[0]?.referralCode, null);
  assert.equal(logged[0]?.productLabel, "A$47 Standard");
});

test("checkout webhook keeps a tester redemption flagged when a creator code is present", async () => {
  const { payload, signature } = signedPayload({
    id: "cs_test_feedback47",
    object: "checkout.session",
    status: "complete",
    amount_total: 0,
    currency: "aud",
    payment_status: "no_payment_required",
    customer_email: "tester@example.test",
    client_reference_id: "amy",
    created: 1_762_000_000,
    discounts: [{ coupon: "39cS8kC8" }],
  });
  const logged: PurchaseLogRecord[] = [];

  const result = await handleCheckoutSessionWebhook(
    payload,
    signature,
    SECRET,
    async (record) => {
      logged.push(record);
      return { ok: true };
    },
    undefined,
    {
      async retrieve() {
        return testerSnapshot();
      },
    },
  );

  assert.equal(result.status, 200);
  assert.equal(logged.length, 1);
  assert.equal(logged[0]?.tester, true);
  assert.equal(logged[0]?.productLabel, "tester/A$0");
  assert.equal(logged[0]?.amountTotal, 0);
  assert.equal(logged[0]?.referralCode, "amy");
  assert.equal(logged[0]?.refunded, false);
});

test("charge.refunded records the creator code and the amount returned", async () => {
  const created = 1_762_000_000;
  const { payload, signature } = signedPayload(
    {
      id: "ch_test_refund",
      object: "charge",
      amount: 4700,
      amount_refunded: 4700,
      currency: "aud",
      refunded: true,
      payment_intent: "pi_test_refund",
      receipt_email: "buyer@example.test",
    },
    "charge.refunded",
  );
  const logged: PurchaseLogRecord[] = [];

  const result = await handleCheckoutSessionWebhook(
    payload,
    signature,
    SECRET,
    async (record) => {
      logged.push(record);
      return { ok: true };
    },
    undefined,
    undefined,
    async () =>
      ({
        id: "cs_test_referred",
        object: "checkout.session",
        client_reference_id: "amy",
        created,
        amount_total: 4700,
        currency: "aud",
        payment_status: "paid",
        status: "complete",
        customer_email: "buyer@example.test",
        payment_intent: "pi_test_refund",
      }) as Stripe.Checkout.Session,
  );

  assert.equal(result.status, 200);
  assert.equal(logged.length, 1);
  assert.equal(logged[0]?.refunded, true);
  assert.equal(logged[0]?.tester, false);
  assert.equal(logged[0]?.referralCode, "amy");
  assert.equal(logged[0]?.sessionId, "cs_test_referred");
  assert.equal(logged[0]?.amountTotal, 4700);
  assert.equal(logged[0]?.amountRefunded, 4700);
  assert.equal(logged[0]?.currency, "aud");
  assert.equal(logged[0]?.paymentStatus, "refunded");
  assert.equal(logged[0]?.createdAt, new Date(created * 1000).toISOString());
  assert.equal(logged[0]?.productLabel, "A$47 Standard");
});

test("charge.refunded on a tester checkout stays a tester row", async () => {
  const { payload, signature } = signedPayload(
    {
      id: "ch_test_tester_refund",
      object: "charge",
      amount: 0,
      amount_refunded: 0,
      currency: "aud",
      refunded: true,
      payment_intent: "pi_test_tester",
    },
    "charge.refunded",
  );
  const logged: PurchaseLogRecord[] = [];

  const result = await handleCheckoutSessionWebhook(
    payload,
    signature,
    SECRET,
    async (record) => {
      logged.push(record);
      return { ok: true };
    },
    undefined,
    undefined,
    async () =>
      ({
        id: "cs_test_feedback47",
        object: "checkout.session",
        client_reference_id: "amy",
        amount_total: 0,
        currency: "aud",
        payment_status: "no_payment_required",
        status: "complete",
        created: 1_762_000_000,
      }) as Stripe.Checkout.Session,
  );

  assert.equal(result.status, 200);
  assert.equal(logged[0]?.tester, true);
  assert.equal(logged[0]?.refunded, true);
  assert.equal(logged[0]?.productLabel, "tester/A$0");
  assert.equal(logged[0]?.amountTotal, 0);
  assert.equal(logged[0]?.referralCode, "amy");
});

test("charge.refunded returns 500 when the session lookup fails", async () => {
  const { payload, signature } = signedPayload(
    {
      id: "ch_test_refund",
      object: "charge",
      amount: 4700,
      amount_refunded: 1000,
      currency: "aud",
      refunded: false,
      payment_intent: "pi_test_partial",
    },
    "charge.refunded",
  );

  const result = await handleCheckoutSessionWebhook(
    payload,
    signature,
    SECRET,
    async () => ({ ok: true }),
    undefined,
    undefined,
    async () => {
      throw new Error("stripe down");
    },
  );

  assert.equal(result.status, 500);
  assert.equal(result.body.error, "Purchase log failed");
});
