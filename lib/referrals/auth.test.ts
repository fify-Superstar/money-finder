import assert from "node:assert/strict";
import test from "node:test";
import {
  adminCookieMatches,
  adminSessionValue,
  readAdminToken,
  tokenMatches,
} from "./auth.ts";

test("admin token comparison rejects empty and mismatched passwords", () => {
  assert.equal(tokenMatches(undefined, "secret"), false);
  assert.equal(tokenMatches("secret", undefined), false);
  assert.equal(tokenMatches("secret", "other"), false);
  assert.equal(tokenMatches(" secret ", "secret"), true);
  assert.equal(readAdminToken({}), null);
  assert.equal(readAdminToken({ ADMIN_REPORT_TOKEN: "  " }), null);
  assert.equal(readAdminToken({ ADMIN_REPORT_TOKEN: "secret" }), "secret");
});

test("the admin cookie stores an HMAC of the token, not the token", () => {
  const cookie = adminSessionValue("secret");
  assert.notEqual(cookie, "secret");
  assert.equal(cookie.includes("secret"), false);
  assert.equal(adminCookieMatches(cookie, { ADMIN_REPORT_TOKEN: "secret" }), true);
  assert.equal(adminCookieMatches("secret", { ADMIN_REPORT_TOKEN: "secret" }), false);
  assert.equal(adminCookieMatches(adminSessionValue("other"), { ADMIN_REPORT_TOKEN: "secret" }), false);
  assert.equal(adminCookieMatches(cookie, {}), false);
});
