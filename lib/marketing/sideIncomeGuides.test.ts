import assert from "node:assert/strict";
import test from "node:test";
import { sideIncomeGuideJsonLd } from "../site/sideIncomeJsonLd.ts";
import {
  guidePlainText,
  guideWordCount,
  relatedGuides,
  sideIncomeGuides,
} from "./sideIncomeGuides.ts";

const BANNED = [
  "sole trader",
  "guarantee",
  "testimonial",
  "thousands of",
  "you will earn",
  "you'll earn",
  "success rate",
  "our users",
  "customers say",
];

test("side-income guides are original, sourced, and inside the word range", () => {
  assert.deepEqual(
    sideIncomeGuides.map((guide) => guide.slug),
    [
      "ideas-australia",
      "extra-money-melbourne",
      "from-home-australia",
      "weekend-australia",
    ],
  );

  const titles = new Set<string>();
  const descriptions = new Set<string>();

  for (const guide of sideIncomeGuides) {
    assert.equal(guide.path, `/side-income/${guide.slug}`);
    const words = guideWordCount(guide);
    assert.ok(
      words >= 600 && words <= 900,
      `${guide.slug} is ${words} words`,
    );
    assert.ok(guide.metaTitle.length > 0);
    assert.ok(guide.metaDescription.length <= 160, guide.metaDescription);
    assert.match(guide.metaDescription, /not a promise of income/i);
    assert.match(guide.metaDescription, /A\$47/);
    titles.add(guide.metaTitle);
    descriptions.add(guide.metaDescription);

    const published = guidePlainText(guide);
    const lower = published.toLowerCase();
    for (const phrase of BANNED) {
      assert.equal(lower.includes(phrase), false, `${guide.slug} ${phrase}`);
    }
    assert.equal(JSON.stringify(guide).includes("ato.gov.au"), true);

    const others = relatedGuides(guide.slug);
    assert.equal(others.length, 3);
    for (const other of others) {
      assert.equal(
        JSON.stringify(guide).includes(other.path),
        true,
        `${guide.slug} should link to ${other.path}`,
      );
    }

    const jsonLd = JSON.stringify(sideIncomeGuideJsonLd(guide));
    assert.match(jsonLd, /"@type":"WebPage"/);
    assert.match(jsonLd, /"@type":"BreadcrumbList"/);
    assert.match(jsonLd, new RegExp(guide.path.replaceAll("/", "\\/")));
    assert.equal(jsonLd.includes("FAQPage"), false);
    assert.equal(jsonLd.includes("aggregateRating"), false);
    assert.equal(jsonLd.includes('"review"'), false);
    assert.equal(jsonLd.includes('"price"'), false);
  }

  assert.equal(titles.size, sideIncomeGuides.length);
  assert.equal(descriptions.size, sideIncomeGuides.length);
});
