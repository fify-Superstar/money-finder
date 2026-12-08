import assert from "node:assert/strict";
import test from "node:test";
import { buildCheckoutClickParameters } from "../checkoutClickEvent.ts";
import { QUESTIONS } from "../assessment/engine.ts";
import {
  HOW_IT_WORKS_LOCATION,
  HOW_IT_WORKS_PATH,
  howItWorksFaqs,
  howItWorksHero,
  howItWorksLimits,
  howItWorksMetaDescription,
  howItWorksMetaTitle,
  howItWorksPreview,
  howItWorksQuestionCount,
  howItWorksQuestionTopics,
  howItWorksSteps,
  howItWorksStorage,
  howItWorksTierNote,
  howItWorksTiers,
} from "./howItWorks.ts";
import { pricingTrackingLocation } from "./pricingLocation.ts";

const STANDARD_LINK = "https://buy.stripe.com/3cI8wQdeocHWg5lbeddnW02";
const PREMIUM_LINK = "https://buy.stripe.com/8x2cN65LW9vK2evbeddnW03";

const allCopy = JSON.stringify([
  howItWorksMetaTitle,
  howItWorksMetaDescription,
  howItWorksHero,
  howItWorksQuestionTopics,
  howItWorksSteps,
  howItWorksTiers,
  howItWorksTierNote,
  howItWorksPreview,
  howItWorksStorage,
  howItWorksLimits,
  howItWorksFaqs,
]);

test("the page lives at /how-it-works", () => {
  assert.equal(HOW_IT_WORKS_PATH, "/how-it-works");
});

test("checkout buttons report the how_it_works location", () => {
  assert.equal(HOW_IT_WORKS_LOCATION, "how_it_works");
  assert.equal(
    pricingTrackingLocation({ trackingLocation: HOW_IT_WORKS_LOCATION }),
    "how_it_works",
  );
});

test("Stripe checkout clicks from this page send begin_checkout parameters", () => {
  const standard = buildCheckoutClickParameters(
    STANDARD_LINK,
    "standard",
    HOW_IT_WORKS_LOCATION,
    HOW_IT_WORKS_PATH,
  );
  assert.equal(standard?.location, "how_it_works");
  assert.equal(standard?.page_path, "/how-it-works");
  assert.equal(standard?.value, 47);
  assert.equal(standard?.currency, "AUD");
  assert.equal(standard?.has_ref, false);
  const premium = buildCheckoutClickParameters(
    PREMIUM_LINK,
    "premium",
    HOW_IT_WORKS_LOCATION,
    HOW_IT_WORKS_PATH,
  );
  assert.equal(premium?.location, "how_it_works");
  assert.equal(premium?.value, 97);
  const ref = buildCheckoutClickParameters(
    `${STANDARD_LINK}?client_reference_id=abc`,
    "standard",
    HOW_IT_WORKS_LOCATION,
    HOW_IT_WORKS_PATH,
  );
  assert.equal(ref?.has_ref, true);
  assert.equal(JSON.stringify(ref).includes("abc"), false);
});

test("non-Stripe links are not checkout clicks", () => {
  assert.equal(
    buildCheckoutClickParameters(
      "https://www.moneyfinderapp.com/preview",
      "standard",
      HOW_IT_WORKS_LOCATION,
      HOW_IT_WORKS_PATH,
    ),
    null,
  );
});

test("the page describes the real 12-question assessment", () => {
  assert.equal(howItWorksQuestionCount, 12);
  assert.equal(QUESTIONS.length, 12);
  // firstName+email share one line, so topics = questions - 1.
  assert.equal(howItWorksQuestionTopics.length, QUESTIONS.length - 1);
  const optional = QUESTIONS.filter((question) => !question.required);
  assert.equal(optional.length, 3);
  assert.equal(
    howItWorksQuestionTopics.filter((topic) => topic.includes("(optional)"))
      .length,
    optional.length,
  );
  assert.match(allCopy, /twelve questions/i);
});

test("prices stay A$47 and A$97 and no other tier or price appears", () => {
  assert.match(allCopy, /A\$47/);
  assert.match(howItWorksTiers[1].name, /A\$97/);
  const prices = new Set(allCopy.match(/A\$[\d,]+/g));
  assert.deepEqual([...prices].sort(), ["A$47", "A$97"]);
  assert.equal(/A\$3,?500|A\$\d{3},|tier 2|tier 3|enterprise/i.test(allCopy), false);
});

test("copy makes no income promises, stats or testimonials", () => {
  assert.equal(new RegExp(["sole", "trader"].join(" "), "i").test(allCopy), false);
  assert.equal(/guaranteed income|earn \$|make \$|per month guaranteed/i.test(allCopy), false);
  assert.equal(/\d+%|\d+,\d{3} (people|users|customers)/i.test(allCopy), false);
  assert.equal(/testimonial|five.star|\brated\b/i.test(allCopy), false);
  assert.match(howItWorksHero.note, /not a promise of income/i);
  assert.match(howItWorksTierNote, /Neither tier guarantees income/);
  assert.match(howItWorksLimits.paragraphs.join(" "), /does not guarantee income/);
});

test("the page says the Money Map is not emailed", () => {
  assert.match(howItWorksStorage.paragraphs[0], /not emailed/);
  assert.match(howItWorksPreview.body, /does not email you a Money Map/);
});
