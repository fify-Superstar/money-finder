import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { fileURLToPath } from "node:url";
import {
  getStripeHandoffConfig,
  POST_PAYMENT_CONTINUE_PATH,
} from "../payment/handoff.ts";
import {
  attributedPremiumCheckoutHref,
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

test("the live A$97 link is unchanged until a valid creator code is present", () => {
  assert.equal(premiumHrefForVisit(), PREMIUM);
  assert.equal(premiumHrefForVisit(undefined, undefined), PREMIUM);
  assert.equal(premiumHrefForVisit("amy", undefined), `${PREMIUM}?client_reference_id=amy`);
  assert.equal(premiumHrefForVisit("NOT VALID", undefined), PREMIUM);
  assert.equal(premiumHrefForVisit(undefined, "amy"), `${PREMIUM}?client_reference_id=amy`);
  assert.equal(premiumHrefForVisit("sam", "amy"), `${PREMIUM}?client_reference_id=sam`);
  assert.equal(premiumHrefForVisit("bad code", "amy"), `${PREMIUM}?client_reference_id=amy`);
  assert.equal(premiumHrefForVisit(["sam"], undefined), `${PREMIUM}?client_reference_id=sam`);
});

test("standard and premium links are attributed independently and never swapped", () => {
  assert.equal(standardHrefForVisit(undefined, "amy"), `${STANDARD}?client_reference_id=amy`);
  assert.equal(premiumHrefForVisit(undefined, "amy"), `${PREMIUM}?client_reference_id=amy`);
  assert.equal(attributedPremiumCheckoutHref(STANDARD, PREMIUM, "amy"), STANDARD);
  assert.equal(attributedStandardCheckoutHref(PREMIUM, STANDARD, "amy"), PREMIUM);
  assert.equal(
    attributedPremiumCheckoutHref(PREMIUM, PREMIUM, "amy"),
    `${PREMIUM}?client_reference_id=amy`,
  );
});

test("demo mode (no Payment Links configured) stays on the assessment path for both tiers", () => {
  const demo = getStripeHandoffConfig({});
  assert.equal(standardHrefForVisit("amy", "sam", demo), POST_PAYMENT_CONTINUE_PATH);
  assert.equal(premiumHrefForVisit("amy", "sam", demo), POST_PAYMENT_CONTINUE_PATH);
});

test("the /preview page attributes the A$47 button the same way as the homepage", () => {
  const previewPage = readFileSync(
    fileURLToPath(new URL("../../app/preview/page.tsx", import.meta.url)),
    "utf8",
  );
  assert.match(previewPage, /standardHrefForVisit/);
  assert.match(previewPage, /REFERRAL_COOKIE_NAME/);
  assert.match(previewPage, /params\.ref/);
  assert.doesNotMatch(previewPage, /getCustomerStartHref/);
  const previewFlow = readFileSync(
    fileURLToPath(new URL("../../components/preview/PreviewFlow.tsx", import.meta.url)),
    "utf8",
  );
  assert.match(previewFlow, /href=\{standardHref\}/);
  assert.match(previewFlow, /Get my Money Map — A\$47/);
});
