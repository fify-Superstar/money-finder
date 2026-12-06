import assert from "node:assert/strict";
import test from "node:test";
import {
  getCustomerPremiumStartHref,
  getCustomerStartHref,
} from "./handoff.ts";

test("public Stripe Payment Links stay on the current A$47 and A$97 checkouts", () => {
  assert.equal(
    getCustomerStartHref(),
    "https://buy.stripe.com/3cI8wQdeocHWg5lbeddnW02",
  );
  assert.equal(
    getCustomerPremiumStartHref(),
    "https://buy.stripe.com/8x2cN65LW9vK2evbeddnW03",
  );
});
