import assert from "node:assert/strict";
import test from "node:test";
import { getCustomerStartHref } from "./handoff.ts";

test("the public A$47 Stripe Payment Link stays on the current checkout", () => {
  assert.equal(
    getCustomerStartHref(),
    "https://buy.stripe.com/3cI8wQdeocHWg5lbeddnW02",
  );
});
