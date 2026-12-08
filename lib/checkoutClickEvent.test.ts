import assert from "node:assert/strict";
import test from "node:test";
import { buildCheckoutClickParameters } from "./checkoutClickEvent.ts";

const STANDARD = "https://buy.stripe.com/3cI8wQdeocHWg5lbeddnW02";
const PREMIUM = "https://buy.stripe.com/8x2cN65LW9vK2evbeddnW03";

test("standard checkout click reports tier, AUD value, page, location and no ref", () => {
  const p = buildCheckoutClickParameters(STANDARD, "standard", "pricing", "/");
  assert.ok(p);
  assert.equal(p.currency, "AUD");
  assert.equal(p.value, 47);
  assert.equal(p.tier, "standard");
  assert.equal(p.location, "pricing");
  assert.equal(p.page_path, "/");
  assert.equal(p.has_ref, false);
});

test("premium checkout click reports A$97", () => {
  const p = buildCheckoutClickParameters(PREMIUM, "premium", "unlock", "/unlock");
  assert.ok(p);
  assert.equal(p.value, 97);
  assert.equal(p.tier, "premium");
});

test("creator link sets has_ref but never leaks the code or URL", () => {
  const p = buildCheckoutClickParameters(
    `${STANDARD}?client_reference_id=amy`,
    "standard",
    "free_preview",
    "/preview",
  );
  assert.ok(p);
  assert.equal(p.has_ref, true);
  assert.equal(JSON.stringify(p).includes("amy"), false);
  assert.equal(JSON.stringify(p).includes("stripe.com"), false);
});

test("an existing promo code on the link is not mistaken for a creator ref", () => {
  const p = buildCheckoutClickParameters(
    `${STANDARD}?prefilled_promo_code=TEST`,
    "standard",
    "pricing",
    "/",
  );
  assert.ok(p);
  assert.equal(p.has_ref, false);
});

test("non-Stripe, non-https and malformed links are not checkout clicks", () => {
  assert.equal(buildCheckoutClickParameters("/assessment", "standard", "x", "/"), null);
  assert.equal(buildCheckoutClickParameters("https://example.com/", "standard", "x", "/"), null);
  assert.equal(buildCheckoutClickParameters("http://buy.stripe.com/x", "standard", "x", "/"), null);
  assert.equal(buildCheckoutClickParameters("not a url", "standard", "x", "/"), null);
});
