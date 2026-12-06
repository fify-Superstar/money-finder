import assert from "node:assert/strict";
import test from "node:test";
import { REFERRAL_QUERY_PARAM as SHARE_REF } from "../share/referral.ts";
import {
  REFERRAL_COOKIE_MAX_AGE_SECONDS,
  REFERRAL_COOKIE_NAME,
  REFERRAL_QUERY_PARAM,
  applyReferralCookie,
  normalizeReferralCode,
  referralCodeFromQueryValues,
  resolveReferralCode,
} from "./code.ts";

test("creator codes are lowercase letters, digits, and hyphens up to 32 characters", () => {
  assert.equal(normalizeReferralCode("amy"), "amy");
  assert.equal(normalizeReferralCode("  Amy "), "amy");
  assert.equal(normalizeReferralCode("ada-1"), "ada-1");
  assert.equal(normalizeReferralCode("a".repeat(32)), "a".repeat(32));
  assert.equal(normalizeReferralCode("a".repeat(33)), null);
  assert.equal(normalizeReferralCode(""), null);
  assert.equal(normalizeReferralCode("   "), null);
  assert.equal(normalizeReferralCode("amy smith"), null);
  assert.equal(normalizeReferralCode("amy_lee"), null);
  assert.equal(normalizeReferralCode("amy/lee"), null);
  assert.equal(normalizeReferralCode("amý"), null);
  assert.equal(normalizeReferralCode(null), null);
  assert.equal(normalizeReferralCode(undefined), null);
});

test("referral capture uses the same ref query as creator links", () => {
  assert.equal(REFERRAL_QUERY_PARAM, "ref");
  assert.equal(REFERRAL_QUERY_PARAM, SHARE_REF);
  assert.equal(REFERRAL_COOKIE_NAME, "mf_ref");
  assert.equal(REFERRAL_COOKIE_MAX_AGE_SECONDS, 30 * 24 * 60 * 60);
});

test("the latest valid ref in one visit wins and invalid values are ignored", () => {
  assert.equal(referralCodeFromQueryValues(["Amy", "sam"]), "sam");
  assert.equal(referralCodeFromQueryValues(["nope!", "ada-1"]), "ada-1");
  assert.equal(referralCodeFromQueryValues(["Amy Smith"]), null);
  assert.equal(referralCodeFromQueryValues([]), null);
});

test("a later valid click replaces the cookie and an invalid click does not", () => {
  assert.equal(resolveReferralCode(["sam"], "amy"), "sam");
  assert.equal(resolveReferralCode(["NOT VALID"], "amy"), "amy");
  assert.equal(resolveReferralCode([], "Amy"), "amy");
  assert.equal(resolveReferralCode([], "bad code"), null);
  assert.equal(resolveReferralCode(["bad code"], null), null);
});

test("a valid ref sets a 30-day cookie and an invalid ref leaves it alone", () => {
  const writes: Array<{ name: string; value: string; maxAge: number; httpOnly: boolean; path: string }> = [];
  const response = {
    cookies: {
      set(
        name: string,
        value: string,
        options: { maxAge: number; httpOnly: boolean; path: string },
      ) {
        writes.push({
          name,
          value,
          maxAge: options.maxAge,
          httpOnly: options.httpOnly,
          path: options.path,
        });
      },
    },
  };

  applyReferralCookie(response, ["Amy"], false);
  assert.equal(writes.length, 1);
  assert.equal(writes[0]?.name, "mf_ref");
  assert.equal(writes[0]?.value, "amy");
  assert.equal(writes[0]?.maxAge, 30 * 24 * 60 * 60);
  assert.equal(writes[0]?.httpOnly, true);
  assert.equal(writes[0]?.path, "/");

  applyReferralCookie(response, ["sam"], true);
  assert.equal(writes[1]?.value, "sam");

  applyReferralCookie(response, ["no spaces"], false);
  assert.equal(writes.length, 2);
});
