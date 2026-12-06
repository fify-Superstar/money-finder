import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import {
  createUnpaidAccessRecord,
  getCustomerPremiumStartHref,
  getCustomerStartHref,
  getOfferedPremiumStartHref,
  getStripeHandoffConfig,
  PREMIUM_TIER_FOR_SALE,
  hasRecordedPayment,
  isPaymentLinked,
  isPremiumPaymentLinked,
  parsePaymentAccess,
  POST_PAYMENT_CONTINUE_PATH,
  readPaymentLinkUrl,
  readPremiumPaymentLinkUrl,
  serializePaymentAccess,
  stripeHandoff,
} from "./handoff.ts";
import {
  PREMIUM_AMOUNT_CENTS,
  classifyPaidProductTier,
} from "./verifySession.ts";

const EXAMPLE_PAYMENT_LINK = "https://buy.stripe.com/test_example_only";

test("customer start href stays on the assessment until a Payment Link is supplied", () => {
  const env = {};
  const config = getStripeHandoffConfig(env);

  assert.equal(readPaymentLinkUrl(env), null);
  assert.equal(readPremiumPaymentLinkUrl(env), null);
  assert.equal(config.paymentLinkUrl, null);
  assert.equal(config.premiumPaymentLinkUrl, null);
  assert.equal(isPaymentLinked(config), false);
  assert.equal(isPremiumPaymentLinked(config), false);
  assert.equal(getCustomerStartHref(config), POST_PAYMENT_CONTINUE_PATH);
  assert.equal(getCustomerPremiumStartHref(config), POST_PAYMENT_CONTINUE_PATH);
  assert.equal(getCustomerStartHref(config), "/assessment");
});

test("a configured Payment Link becomes the landing CTA without changing assessment routes", () => {
  const config = getStripeHandoffConfig({
    STRIPE_PAYMENT_LINK_URL: EXAMPLE_PAYMENT_LINK,
  });

  assert.equal(isPaymentLinked(config), true);
  assert.equal(getCustomerStartHref(config), EXAMPLE_PAYMENT_LINK);
  assert.equal(POST_PAYMENT_CONTINUE_PATH, "/assessment");
});

test("a configured premium Payment Link uses the same https wrapper as the standard link", () => {
  const premium = "https://buy.stripe.com/test_premium_example_only";
  const config = getStripeHandoffConfig({
    STRIPE_PREMIUM_PAYMENT_LINK_URL: premium,
  });

  assert.equal(readPremiumPaymentLinkUrl({ STRIPE_PREMIUM_PAYMENT_LINK_URL: premium }), premium);
  assert.equal(config.premiumPaymentLinkUrl, premium);
  assert.equal(isPremiumPaymentLinked(config), true);
  assert.equal(isPaymentLinked(config), true);
  assert.equal(getCustomerPremiumStartHref(config), premium);
  assert.equal(getCustomerStartHref(config), POST_PAYMENT_CONTINUE_PATH);
  assert.equal(
    readPremiumPaymentLinkUrl({ STRIPE_PREMIUM_PAYMENT_LINK_URL: "not-a-url" }),
    null,
  );
  assert.equal(
    readPremiumPaymentLinkUrl({
      STRIPE_PREMIUM_PAYMENT_LINK_URL: "http://buy.stripe.com/test",
    }),
    null,
  );
  assert.equal(
    readPremiumPaymentLinkUrl({ STRIPE_PREMIUM_PAYMENT_LINK_URL: "   " }),
    null,
  );
});

test("invalid or non-https Payment Link values are ignored", () => {
  assert.equal(readPaymentLinkUrl({ STRIPE_PAYMENT_LINK_URL: "not-a-url" }), null);
  assert.equal(
    readPaymentLinkUrl({ STRIPE_PAYMENT_LINK_URL: "http://buy.stripe.com/test" }),
    null,
  );
  assert.equal(readPaymentLinkUrl({ STRIPE_PAYMENT_LINK_URL: "   " }), null);
});

test("complete route requires Stripe retrieval and does not treat session_id as payment", () => {
  const complete = readFileSync(
    fileURLToPath(new URL("../../app/api/stripe/complete/route.ts", import.meta.url)),
    "utf8",
  );
  const success = readFileSync(
    fileURLToPath(new URL("../../app/(funnel)/success/page.tsx", import.meta.url)),
    "utf8",
  );

  assert.match(complete, /verifyPaidCheckoutSession/);
  assert.match(complete, /issueAccessCookieValue/);
  assert.match(complete, /ACCESS_COOKIE_NAME/);
  assert.doesNotMatch(complete, /hasRecordedPayment|PaymentAccessRecord/);
  assert.match(success, /\/api\/stripe\/complete/);
  assert.match(success, /verifyAccessToken/);
  assert.doesNotMatch(success, /hasRecordedPayment/);
});

test("premium sales are paused without dropping the A$97 link or access check", () => {
  assert.equal(PREMIUM_TIER_FOR_SALE, false);
  assert.equal(getOfferedPremiumStartHref(), null);
  assert.equal(
    stripeHandoff.paymentLinkUrl,
    "https://buy.stripe.com/3cI8wQdeocHWg5lbeddnW02",
  );
  assert.equal(getCustomerStartHref(), stripeHandoff.paymentLinkUrl);
  assert.equal(
    stripeHandoff.premiumPaymentLinkUrl,
    "https://buy.stripe.com/8x2cN65LW9vK2evbeddnW03",
  );
  assert.equal(PREMIUM_AMOUNT_CENTS, 9700);
  assert.equal(classifyPaidProductTier(PREMIUM_AMOUNT_CENTS, "aud"), "premium");
});

test("live handoff uses the current Standard and Premium checkout links", () => {
  assert.equal(stripeHandoff.paymentLinkUrl, "https://buy.stripe.com/3cI8wQdeocHWg5lbeddnW02");
  assert.equal(stripeHandoff.premiumPaymentLinkUrl, "https://buy.stripe.com/8x2cN65LW9vK2evbeddnW03");
  assert.equal(typeof stripeHandoff.paymentLinkUrl === "string" || stripeHandoff.paymentLinkUrl === null, true);
  assert.equal(
    typeof stripeHandoff.premiumPaymentLinkUrl === "string" ||
      stripeHandoff.premiumPaymentLinkUrl === null,
    true,
  );
});

test("payment access records round-trip and stay unpaid until paidAt is set", () => {
  const unpaid = createUnpaidAccessRecord();
  const restored = parsePaymentAccess(serializePaymentAccess(unpaid));

  assert.equal(hasRecordedPayment(unpaid), false);
  assert.deepEqual(restored, unpaid);
  assert.equal(parsePaymentAccess("not-json"), null);
});
