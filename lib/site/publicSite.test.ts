import assert from "node:assert/strict";
import test from "node:test";
import { business, operatorLine, operatorStatement } from "./business.ts";
import { siteJsonLd } from "./jsonLd.ts";
import { publicPages, SITE_ORIGIN } from "./publicSite.ts";

test("public pages omit paid routes and an empty about page", () => {
  assert.equal(business.about, "");
  assert.equal(business.abn, "94 203 108 486");
  assert.equal(business.legalName, "Wafa Abdalla");
  assert.equal(business.operatorKind, "sole trader");
  assert.equal(business.contactEmail, "moneyfinderapp@gmail.com");
  assert.equal(business.refundPolicy, "");
  assert.deepEqual(business.testimonials, []);
  const paths = publicPages().map((page) => page.path);
  assert.deepEqual(paths, ["/", "/privacy", "/terms"]);
  assert.equal(paths.includes("/about"), false);
  assert.equal(paths.includes("/assessment"), false);
  assert.equal(paths.includes("/results"), false);
  assert.equal(operatorLine(), "Wafa Abdalla, sole trader");
  assert.equal(
    operatorStatement(),
    "Money Finder is operated by Wafa Abdalla, trading as a sole trader. ABN 94 203 108 486.",
  );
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
