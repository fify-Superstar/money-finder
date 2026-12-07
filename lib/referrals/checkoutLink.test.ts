import assert from "node:assert/strict";
import test from "node:test";
import {
  getStripeHandoffConfig,
  POST_PAYMENT_CONTINUE_PATH,
} from "../payment/handoff.ts";
import {
  attributedStandardCheckoutHref,
  premiumHrefForVisit,
  standardHrefForVisit,
  withClientReferenceId,
} from "./checkoutLink.ts";

const STANDARD = "https://buy.stripe.com/3cI8wQdeocHWg5lbeddnW02";
const PREMIUM = "https://buy.stripe.com/8x2cN65LW9vK2evbeddnW03";

test("the live A$47 link is unchanged until a valid creator code is present", () => {
  assert.equal(standardHrefForVisit(undefined, undefined), STANDARD);
  assert.equal(standardHrefForVisit("amy", undefined), `${STANDARD}?client_reference_id=amy`);
  assert.equal(standardHrefForVisit("NOT VALID", undefined), STANDARD);
  assert.equal(standardHrefForVisit(undefined, "amy"), `${STANDARD}?client_reference_id=amy`);
  assert.equal(standardHrefForVisit("sam", "amy"), `${STANDARD}?client_reference_id=sam`);
  assert.equal(standardHrefForVisit("bad code", "amy"), `${STANDARD}?client_reference_id=amy`);
});

test("client_reference_id keeps an existing promo parameter and the same Payment Link path", () => {
  const base = `${STANDARD}?prefilled_promo_code=SAVE10`;
  const linked = withClientReferenceId(base, "Amy");
  const url = new URL(linked);
  assert.equal(`${url.origin}${url.pathname}`, STANDARD);
  assert.equal(url.searchParams.get("prefilled_promo_code"), "SAVE10");
  assert.equal(url.searchParams.get("client_reference_id"), "amy");
  assert.equal(withClientReferenceId(linked, "amy"), linked);
});

test("an invalid code, a relative path, or http does not gain a referral parameter", () => {
  assert.equal(withClientReferenceId(STANDARD, "Amy Smith"), STANDARD);
  assert.equal(withClientReferenceId(STANDARD, ""), STANDARD);
  assert.equal(withClientReferenceId(STANDARD, null), STANDARD);
  assert.equal(withClientReferenceId("/assessment", "amy"), "/assessment");
  assert.equal(withClientReferenceId("http://buy.stripe.com/test", "amy"), "http://buy.stripe.com/test");
});

test("the A$97 link and demo assessment path are not attributed", () => {
  assert.equal(premiumHrefForVisit(), PREMIUM);
  assert.equal(
    attributedStandardCheckoutHref(PREMIUM, STANDARD, "amy"),
    PREMIUM,
  );
  const demo = getStripeHandoffConfig({});
  assert.equal(standardHrefForVisit("amy", "sam", demo), POST_PAYMENT_CONTINUE_PATH);
  assert.equal(premiumHrefForVisit(demo), POST_PAYMENT_CONTINUE_PATH);
});
