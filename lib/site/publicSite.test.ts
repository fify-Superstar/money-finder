import assert from "node:assert/strict";
import test from "node:test";
import { business, operatorLine, operatorStatement } from "./business.ts";
import { siteJsonLd } from "./jsonLd.ts";
import { publicPages, SITE_ORIGIN } from "./publicSite.ts";

test("public pages include About once it is written and omit paid routes", () => {
  assert.match(business.about, /practical first week sized to your time and budget/);
  assert.match(business.about, /what to avoid based on what you told us/);
  assert.match(business.about, /There are no income promises/);
  assert.match(business.about, /Get your Money Map/);
  assert.equal(business.abn, "94 203 108 486");
  assert.equal(business.legalName, "Wafa Abdalla");
  assert.equal(business.operatorKind, "");
  assert.equal(business.contactEmail, "moneyfinderapp@gmail.com");
  assert.match(business.refundPolicy, /14 days/);
  assert.match(business.refundPolicy, /refund you in full/);
  assert.match(business.refundPolicy, /moneyfinderapp@gmail.com/);
  assert.match(business.refundPolicy, /Australian Consumer Law/);
  assert.deepEqual(business.testimonials, []);
  const paths = publicPages().map((page) => page.path);
  assert.deepEqual(paths, [
    "/",
    "/side-income/students",
    "/side-income/parents",
    "/side-income/office-workers",
    "/side-income/tradies",
    "/side-income/ideas-australia",
    "/side-income/extra-money-melbourne",
    "/side-income/from-home-australia",
    "/side-income/weekend-australia",
    "/privacy",
    "/terms",
    "/about",
    "/partners",
    "/how-it-works",
  ]);
  assert.equal(paths.includes("/about"), true);
  assert.equal(paths.includes("/assessment"), false);
  assert.equal(paths.includes("/results"), false);
  assert.equal(paths.some((path) => path.startsWith("/admin")), false);
  assert.equal(operatorLine(), "Wafa Abdalla · ABN 94 203 108 486");
  assert.equal(
    operatorStatement(),
    "Money Finder is operated by Wafa Abdalla. ABN 94 203 108 486.",
  );
  assert.equal(JSON.stringify(business).includes("sole trader"), false);
});

test("structured data states the A$47 product and no unfilled business facts", () => {
  const nodes = siteJsonLd();
  const organisation = nodes[0];
  const product = nodes[1];
  assert.equal(organisation?.name, "Money Finder");
  assert.equal(organisation?.url, `${SITE_ORIGIN}/`);
  assert.equal(organisation?.legalName, "Wafa Abdalla");
  assert.equal(organisation?.taxID, "94 203 108 486");
  assert.equal(organisation?.email, "moneyfinderapp@gmail.com");
  assert.equal(product?.name, "Money Finder Money Map");
  const offers = product?.offers as { price?: string; priceCurrency?: string };
  assert.equal(offers.price, "47");
  assert.equal(offers.priceCurrency, "AUD");
  assert.equal(JSON.stringify(nodes).includes("97"), false);
  assert.equal(JSON.stringify(nodes).includes("aggregateRating"), false);
});
