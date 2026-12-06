import assert from "node:assert/strict";
import test from "node:test";
import { business } from "./business.ts";
import { siteJsonLd } from "./jsonLd.ts";
import { publicPages, SITE_ORIGIN } from "./publicSite.ts";

test("public pages omit paid routes and an empty about page", () => {
  assert.equal(business.about, "");
  assert.equal(business.abn, "");
  assert.equal(business.contactEmail, "");
  assert.equal(business.refundPolicy, "");
  assert.equal(business.legalName, "");
  assert.deepEqual(business.testimonials, []);
  const paths = publicPages().map((page) => page.path);
  assert.deepEqual(paths, ["/", "/privacy", "/terms"]);
  assert.equal(paths.includes("/about"), false);
  assert.equal(paths.includes("/assessment"), false);
  assert.equal(paths.includes("/results"), false);
});

test("structured data states the A$47 product and no unfilled business facts", () => {
  const nodes = siteJsonLd();
  const organisation = nodes[0];
  const product = nodes[1];
  assert.equal(organisation?.name, "Money Finder");
  assert.equal(organisation?.url, `${SITE_ORIGIN}/`);
  assert.equal("email" in (organisation ?? {}), false);
  assert.equal("taxID" in (organisation ?? {}), false);
  assert.equal("legalName" in (organisation ?? {}), false);
  assert.equal(product?.name, "Money Finder Money Map");
  const offers = product?.offers as { price?: string; priceCurrency?: string };
  assert.equal(offers.price, "47");
  assert.equal(offers.priceCurrency, "AUD");
  assert.equal(JSON.stringify(nodes).includes("97"), false);
  assert.equal(JSON.stringify(nodes).includes("aggregateRating"), false);
});
