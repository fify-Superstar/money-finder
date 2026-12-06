import assert from "node:assert/strict";
import test from "node:test";
import {
  CHECKOUT_SESSION_EXPAND,
  FEEDBACK_TESTER_COUPON_ID,
  STANDARD_PRICE_ID,
  STANDARD_PRODUCT_ID,
  checkoutSnapshotFromStripe,
  createStripeSessionLookup,
  isFeedbackTesterCheckout,
  verifyPaidCheckoutSession,
  classifyPaidProductTier,
  type CheckoutSessionSnapshot,
} from "./verifySession.ts";

const PAID_ID = "cs_test_paidSession123";

function snapshot(
  overrides: Partial<CheckoutSessionSnapshot> = {},
): CheckoutSessionSnapshot {
  return {
    id: PAID_ID,
    status: "complete",
    payment_status: "paid",
    amount_total: 9700,
    currency: "aud",
    customer_email: "paid@example.test",
    created: 1_700_000_000,
    ...overrides,
  };
}

function lookup(session: CheckoutSessionSnapshot | Error) {
  return {
    async retrieve() {
      if (session instanceof Error) {
        throw session;
      }
      return session;
    },
  };
}

test("malformed session IDs are rejected without calling Stripe", async () => {
  let called = false;
  const result = await verifyPaidCheckoutSession("not-a-session", {
    async retrieve() {
      called = true;
      return snapshot();
    },
  });

  assert.equal(result.ok, false);
  if (!result.ok) {
    assert.equal(result.reason, "malformed");
  }
  assert.equal(called, false);
});

test("missing session IDs are rejected", async () => {
  const missing = await verifyPaidCheckoutSession(null, lookup(snapshot()));
  const empty = await verifyPaidCheckoutSession("  ", lookup(snapshot()));
  assert.equal(missing.ok, false);
  assert.equal(empty.ok, false);
  if (!missing.ok) {
    assert.equal(missing.reason, "missing");
  }
});

test("unpaid Stripe sessions are rejected", async () => {
  const result = await verifyPaidCheckoutSession(
    PAID_ID,
    lookup(snapshot({ payment_status: "unpaid" })),
  );
  assert.equal(result.ok, false);
  if (!result.ok) {
    assert.equal(result.reason, "unpaid");
  }
});

test("incomplete Stripe sessions are rejected", async () => {
  const result = await verifyPaidCheckoutSession(
    PAID_ID,
    lookup(snapshot({ status: "open", payment_status: "unpaid" })),
  );
  assert.equal(result.ok, false);
  if (!result.ok) {
    assert.equal(result.reason, "incomplete");
  }
});

test("complete but unpaid sessions are rejected", async () => {
  const result = await verifyPaidCheckoutSession(
    PAID_ID,
    lookup(snapshot({ status: "complete", payment_status: "unpaid" })),
  );
  assert.equal(result.ok, false);
  if (!result.ok) {
    assert.equal(result.reason, "unpaid");
  }
});

test("incomplete sessions are rejected even if payment_status is paid", async () => {
  const result = await verifyPaidCheckoutSession(
    PAID_ID,
    lookup(snapshot({ status: "open", payment_status: "paid" })),
  );
  assert.equal(result.ok, false);
  if (!result.ok) {
    assert.equal(result.reason, "incomplete");
  }
});

test("missing STRIPE_SECRET_KEY cannot retrieve a session and is not treated as paid", async () => {
  const lookupWithoutKey = createStripeSessionLookup({ STRIPE_SECRET_KEY: "" });
  await assert.rejects(
    () => lookupWithoutKey.retrieve(PAID_ID),
    /STRIPE_SECRET_KEY is not configured/,
  );

  const result = await verifyPaidCheckoutSession(PAID_ID, lookupWithoutKey);
  assert.equal(result.ok, false);
  if (!result.ok) {
    assert.equal(result.reason, "unavailable");
  }
});

test("valid paid A$97 AUD sessions are accepted", async () => {
  const result = await verifyPaidCheckoutSession(PAID_ID, lookup(snapshot()));
  assert.equal(result.ok, true);
  if (result.ok) {
    assert.equal(result.payment.sessionId, PAID_ID);
    assert.equal(result.payment.email, "paid@example.test");
    assert.equal(result.payment.paidAt, "2023-11-14T22:13:20.000Z");
  }
});

test("valid paid A$47 AUD sessions are accepted", async () => {
  const result = await verifyPaidCheckoutSession(
    PAID_ID,
    lookup(snapshot({ amount_total: 4700, currency: "aud" })),
  );
  assert.equal(result.ok, true);
  if (result.ok) {
    assert.equal(result.payment.sessionId, PAID_ID);
  }
});

test("classifyPaidProductTier maps A$47 and A$97 AUD only", () => {
  assert.equal(classifyPaidProductTier(4700, "aud"), "standard");
  assert.equal(classifyPaidProductTier(9700, "AUD"), "premium");
  assert.equal(classifyPaidProductTier(4700, "usd"), null);
  assert.equal(classifyPaidProductTier(2000, "aud"), null);
  assert.equal(classifyPaidProductTier(null, "aud"), null);
});

test("paid sessions outside the A$47 and A$97 AUD tiers are rejected", async () => {
  const otherAmount = await verifyPaidCheckoutSession(
    PAID_ID,
    lookup(snapshot({ amount_total: 2000, currency: "aud" })),
  );
  const otherCurrency = await verifyPaidCheckoutSession(
    PAID_ID,
    lookup(snapshot({ amount_total: 9700, currency: "usd" })),
  );
  const tierOneWrongCurrency = await verifyPaidCheckoutSession(
    PAID_ID,
    lookup(snapshot({ amount_total: 4700, currency: "usd" })),
  );
  const missingAmount = await verifyPaidCheckoutSession(
    PAID_ID,
    lookup(snapshot({ amount_total: null, currency: "aud" })),
  );

  assert.equal(otherAmount.ok, false);
  assert.equal(otherCurrency.ok, false);
  assert.equal(tierOneWrongCurrency.ok, false);
  assert.equal(missingAmount.ok, false);
  if (!otherAmount.ok) {
    assert.equal(otherAmount.reason, "wrong_price");
  }
  if (!otherCurrency.ok) {
    assert.equal(otherCurrency.reason, "wrong_price");
  }
  if (!tierOneWrongCurrency.ok) {
    assert.equal(tierOneWrongCurrency.reason, "wrong_price");
  }
  if (!missingAmount.ok) {
    assert.equal(missingAmount.reason, "wrong_price");
  }
});

const STANDARD_LINE = {
  data: [
    {
      price: {
        id: "price_1UQSCIKGvlehLKyZqZBSvHsx",
        product: "prod_VC9f5Sc2DPpwQ7",
      },
    },
  ],
  has_more: false,
};

function testerSession(
  overrides: Partial<CheckoutSessionSnapshot> = {},
): CheckoutSessionSnapshot {
  return snapshot({
    payment_status: "no_payment_required",
    amount_total: 0,
    currency: "aud",
    discounts: [{ coupon: "39cS8kC8" }],
    line_items: STANDARD_LINE,
    ...overrides,
  });
}

test("feedback tester coupon id is the single config constant", () => {
  assert.equal(FEEDBACK_TESTER_COUPON_ID, "39cS8kC8");
  assert.equal(STANDARD_PRICE_ID, "price_1UQSCIKGvlehLKyZqZBSvHsx");
  assert.equal(STANDARD_PRODUCT_ID, "prod_VC9f5Sc2DPpwQ7");
  assert.ok(CHECKOUT_SESSION_EXPAND.includes("line_items"));
  assert.ok(CHECKOUT_SESSION_EXPAND.includes("discounts.promotion_code"));
  assert.ok(CHECKOUT_SESSION_EXPAND.includes("total_details.breakdown"));
});

test("a completed FEEDBACK47 session is accepted as standard, not Premium", async () => {
  const fromCoupon = await verifyPaidCheckoutSession(
    PAID_ID,
    lookup(testerSession()),
  );
  const fromPromotionCode = await verifyPaidCheckoutSession(
    PAID_ID,
    lookup(
      testerSession({
        currency: "AUD",
        discounts: [
          {
            coupon: null,
            promotion_code: {
              promotion: { coupon: { id: "39cS8kC8" } },
            },
          },
        ],
      }),
    ),
  );
  const fromBreakdown = await verifyPaidCheckoutSession(
    PAID_ID,
    lookup(
      testerSession({
        discounts: null,
        total_details: {
          breakdown: {
            discounts: [
              {
                discount: {
                  source: { coupon: "39cS8kC8" },
                  promotion_code: {
                    promotion: { coupon: "39cS8kC8" },
                  },
                },
              },
            ],
          },
        },
      }),
    ),
  );

  for (const result of [fromCoupon, fromPromotionCode, fromBreakdown]) {
    assert.equal(result.ok, true);
    if (result.ok) {
      assert.equal(result.payment.sessionId, PAID_ID);
      assert.equal(result.payment.email, "paid@example.test");
      assert.equal(result.payment.amountTotal, 0);
    }
  }
  assert.equal(classifyPaidProductTier(0, "aud"), null);
  assert.notEqual(classifyPaidProductTier(0, "aud"), "premium");
});

test("a $0 session with another coupon is rejected", async () => {
  const otherCoupon = await verifyPaidCheckoutSession(
    PAID_ID,
    lookup(testerSession({ discounts: [{ coupon: "COMP-100" }] })),
  );
  const stacked = await verifyPaidCheckoutSession(
    PAID_ID,
    lookup(
      testerSession({
        discounts: [{ coupon: "39cS8kC8" }, { coupon: "COMP-100" }],
      }),
    ),
  );
  const disagreed = await verifyPaidCheckoutSession(
    PAID_ID,
    lookup(
      testerSession({
        discounts: [{ coupon: "39cS8kC8" }],
        total_details: {
          breakdown: {
            discounts: [{ discount: { source: { coupon: "COMP-100" } } }],
          },
        },
      }),
    ),
  );

  assert.equal(otherCoupon.ok, false);
  assert.equal(stacked.ok, false);
  assert.equal(disagreed.ok, false);
  if (!otherCoupon.ok) {
    assert.equal(otherCoupon.reason, "unpaid");
  }
  if (!stacked.ok) {
    assert.equal(stacked.reason, "unpaid");
  }
});

test("a $0 session with no discount is rejected", async () => {
  const noDiscount = await verifyPaidCheckoutSession(
    PAID_ID,
    lookup(testerSession({ discounts: null, total_details: null })),
  );
  const emptyDiscount = await verifyPaidCheckoutSession(
    PAID_ID,
    lookup(testerSession({ discounts: [] })),
  );

  assert.equal(noDiscount.ok, false);
  assert.equal(emptyDiscount.ok, false);
  if (!noDiscount.ok) {
    assert.equal(noDiscount.reason, "unpaid");
  }
  if (!emptyDiscount.ok) {
    assert.equal(emptyDiscount.reason, "unpaid");
  }
});

test("a no_payment_required session for the wrong price is rejected", async () => {
  const wrongPrice = await verifyPaidCheckoutSession(
    PAID_ID,
    lookup(
      testerSession({
        line_items: {
          data: [{ price: { id: "price_other", product: "prod_other" } }],
        },
      }),
    ),
  );
  const wrongProduct = await verifyPaidCheckoutSession(
    PAID_ID,
    lookup(
      testerSession({
        line_items: {
          data: [
            {
              price: {
                id: "price_1UQSCIKGvlehLKyZqZBSvHsx",
                product: "prod_premium",
              },
            },
          ],
        },
      }),
    ),
  );
  const premiumAmount = await verifyPaidCheckoutSession(
    PAID_ID,
    lookup(testerSession({ amount_total: 9700 })),
  );

  assert.equal(wrongPrice.ok, false);
  assert.equal(wrongProduct.ok, false);
  assert.equal(premiumAmount.ok, false);
  if (!wrongPrice.ok) {
    assert.equal(wrongPrice.reason, "wrong_price");
  }
  if (!wrongProduct.ok) {
    assert.equal(wrongProduct.reason, "wrong_price");
  }
  if (!premiumAmount.ok) {
    assert.equal(premiumAmount.reason, "wrong_price");
  }
  assert.equal(classifyPaidProductTier(9700, "aud"), "premium");
});

test("checkout retrieve keeps the tester price, product, and coupon", () => {
  const snapshotFromStripe = checkoutSnapshotFromStripe({
    id: PAID_ID,
    status: "complete",
    payment_status: "no_payment_required",
    amount_total: 0,
    currency: "aud",
    customer_email: "tester@example.test",
    discounts: [
      {
        coupon: "39cS8kC8",
        promotion_code: "promo_1UjiAhKGvlehLKyZ409RUHsp",
      },
    ],
    line_items: {
      object: "list",
      has_more: false,
      url: "/v1/checkout/sessions/cs_test/line_items",
      data: [
        {
          price: {
            id: "price_1UQSCIKGvlehLKyZqZBSvHsx",
            product: "prod_VC9f5Sc2DPpwQ7",
          },
        },
      ],
    },
    total_details: {
      amount_discount: 4700,
      amount_shipping: 0,
      amount_tax: 0,
      breakdown: {
        discounts: [
          {
            amount: 4700,
            discount: {
              source: { coupon: "39cS8kC8", type: "coupon" },
              promotion_code: "promo_1UjiAhKGvlehLKyZ409RUHsp",
            },
          },
        ],
        taxes: [],
      },
    },
  } as never);

  assert.equal(isFeedbackTesterCheckout(snapshotFromStripe), true);
});

test("a paid zero-amount session is still rejected", async () => {
  const result = await verifyPaidCheckoutSession(
    PAID_ID,
    lookup(testerSession({ payment_status: "paid" })),
  );
  assert.equal(result.ok, false);
  if (!result.ok) {
    assert.equal(result.reason, "wrong_price");
  }
});

test("Stripe retrieve failures are not treated as paid", async () => {
  const result = await verifyPaidCheckoutSession(
    PAID_ID,
    lookup(new Error("network")),
  );
  assert.equal(result.ok, false);
  if (!result.ok) {
    assert.equal(result.reason, "unavailable");
  }
});
