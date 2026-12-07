import assert from "node:assert/strict";
import test from "node:test";
import {
  buildPreviewSignupRecord,
  logPreviewSignupToGoogleSheet,
} from "./logPreviewSignup.ts";

const record = buildPreviewSignupRecord({
  loggedAt: "2026-12-06T00:00:00.000Z",
  email: "reader@example.com",
  answers: {
    goal: "Generate secondary side income",
    time: "5–10 hours",
    skill: "Writing and Content Creation",
    budget: "0 dollars",
  },
  teaser: {
    rank: 1,
    name: "Proofreading & Editing",
    why: "It fits the time and starting budget you chose.",
  },
  marketingConsent: false,
});

test("preview signup log skips when GOOGLE_SHEETS_LOG_URL is empty", async () => {
  let called = false;
  const result = await logPreviewSignupToGoogleSheet(record, {}, async () => {
    called = true;
    return { ok: true };
  });
  assert.equal(result.ok, true);
  if (result.ok) {
    assert.equal(result.skipped, true);
  }
  assert.equal(called, false);
});

test("preview signup posts recordType preview_signup and not a purchase row", async () => {
  let body = "";
  let authorization = "";
  const result = await logPreviewSignupToGoogleSheet(
    record,
    {
      GOOGLE_SHEETS_LOG_URL: "https://example.test/sheets-log",
      GOOGLE_SHEETS_LOG_TOKEN: "sheet-token",
    },
    async (_url, init) => {
      body = init.body;
      authorization = init.headers.authorization ?? "";
      return { ok: true };
    },
  );

  assert.equal(result.ok, true);
  assert.equal(authorization, "Bearer sheet-token");
  const parsed = JSON.parse(body) as Record<string, unknown>;
  assert.equal(parsed.recordType, "preview_signup");
  assert.equal(parsed.source, "free_preview");
  assert.equal(parsed.email, "reader@example.com");
  assert.equal(parsed.marketingConsent, false);
  assert.equal("amountTotal" in parsed, false);
  assert.equal("productTier" in parsed, false);
  assert.equal("sessionId" in parsed, false);
});

test("preview signup surfaces a rejected sheet without throwing", async () => {
  const result = await logPreviewSignupToGoogleSheet(
    record,
    { GOOGLE_SHEETS_LOG_URL: "https://example.test/sheets-log" },
    async () => {
      throw new Error("network down");
    },
  );
  assert.equal(result.ok, false);
  if (!result.ok) {
    assert.equal(result.reason, "sheets_unavailable");
  }
});
