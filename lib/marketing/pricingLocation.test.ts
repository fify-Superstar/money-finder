import assert from "node:assert/strict";
import test from "node:test";
import {
  pricingTrackingLocation,
  purchaseBarShouldHide,
} from "./pricingLocation.ts";

test("homepage pricing reports its own location", () => {
  assert.equal(pricingTrackingLocation({ trackingLocation: "pricing" }), "pricing");
});

test("an explicit location wins over the section id", () => {
  assert.equal(
    pricingTrackingLocation({ id: "unlock", trackingLocation: "pricing" }),
    "pricing",
  );
});

test("the /unlock page keeps reporting its section id", () => {
  assert.equal(pricingTrackingLocation({ id: "pricing" }), "pricing");
});

test("falls back to homepage_repeat when nothing is given", () => {
  assert.equal(pricingTrackingLocation({}), "homepage_repeat");
});

test("purchase bar hides while any marked section is in view", () => {
  assert.equal(purchaseBarShouldHide([]), false);
  assert.equal(purchaseBarShouldHide([false, false]), false);
  assert.equal(purchaseBarShouldHide([false, true]), true);
});
