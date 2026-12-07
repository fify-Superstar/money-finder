import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import {
  partnerApplyMailto,
  partnerInstagramUrl,
  partnerProgramText,
} from "./partnerProgram.ts";

const root = join(dirname(fileURLToPath(import.meta.url)), "../..");

const BANNED = [
  "sole trader",
  "guarantee",
  "you will earn",
  "you'll earn",
  "account number",
  "bsb",
  "sort code",
  "iban",
  "?ref=",
  "referral code",
];

test("partner copy stays inside the published claims", () => {
  const text = partnerProgramText();
  const lower = text.toLowerCase();
  for (const phrase of BANNED) {
    assert.equal(lower.includes(phrase), false, phrase);
  }

  assert.match(text, /Join the Money Finder Partner Program/);
  assert.match(text, /one-time A\$47 Money Map for people in Australia/);
  assert.match(text, /Answer 12 questions/);
  assert.match(text, /top three income ideas, why they fit, and practical first steps/);
  assert.match(text, /There is no subscription/);
  assert.match(text, /ranked fits, not a promise of income/);
  assert.match(text, /not financial advice/);
  assert.match(text, /A free code to try it first/);
  assert.match(text, /your own link/i);
  assert.match(text, /30% of every sale through your link/);
  assert.match(text, /about A\$14 per A\$47 sale/);
  assert.match(text, /net of refunds/);
  assert.match(text, /Last-click within 30 days/);
  assert.match(text, /bank transfer or PayID/);
  assert.match(text, /by the 15th for the previous month/);
  assert.match(text, /A\$20 minimum/);
  assert.match(text, /Free to join/);
  assert.match(text, /Nothing to buy/);
  assert.match(text, /clear #Ad disclosure/);
  assert.match(text, /budgeting, saving, and side-income content/);
  assert.match(text, /14-day refund/);
  assert.match(text, /No income promises/);
  assert.equal(partnerInstagramUrl, "https://www.instagram.com/moneyfindermap/");
  assert.match(text, /DM PARTNER to @moneyfindermap on Instagram/);
});

test("partner apply email asks for profile details and not bank account numbers", () => {
  const href = partnerApplyMailto();
  assert.equal(
    href.startsWith(
      "mailto:moneyfinderapp@gmail.com?subject=Partner%20Program&body=",
    ),
    true,
  );
  const body = decodeURIComponent(href.slice(href.indexOf("body=") + 5));
  assert.match(body, /^Name:/);
  assert.match(body, /Instagram \/ TikTok \/ site handle:/);
  assert.match(body, /Audience size:/);
  assert.match(body, /Preferred payout method \(bank transfer or PayID\):/);
  assert.equal(/account|bsb|payid address|card number/i.test(body), false);
});

test("partner page has no form and the footer links to it", () => {
  const page = readFileSync(
    join(root, "components/marketing/PartnerProgramPage.tsx"),
    "utf8",
  );
  const route = readFileSync(join(root, "app/partners/page.tsx"), "utf8");
  const footer = readFileSync(
    join(root, "components/layout/SiteFooter.tsx"),
    "utf8",
  );
  const combined = `${page}\n${route}\n${footer}`.toLowerCase();
  assert.equal(combined.includes("sole trader"), false);
  assert.equal(page.includes("<form"), false);
  assert.equal(page.includes("<input"), false);
  assert.match(footer, /href: "\/partners", label: "Partners"/);
  assert.match(route, /canonical: partnerUrl/);
});
