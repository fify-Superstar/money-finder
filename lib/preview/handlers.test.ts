import assert from "node:assert/strict";
import test from "node:test";
import { previewIdeas } from "./matchPreview.ts";
import type { PreviewAnswers } from "./questions.ts";
import { handlePreviewTeaser, handlePreviewUnlock, normalizePreviewEmail } from "./handlers.ts";
import { createRateLimitStore } from "./rateLimit.ts";
import type { PreviewSignupRecord } from "../sheets/logPreviewSignup.ts";

const answers: PreviewAnswers = {
  goal: "Generate secondary side income",
  time: "5–10 hours",
  skill: "Writing and Content Creation",
  budget: "0 dollars",
};

function request(body: unknown, ip = "203.0.113.10"): Request {
  return new Request("https://moneyfinderapp.com/api/preview/unlock", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-forwarded-for": ip,
    },
    body: JSON.stringify(body),
  });
}

test("email check rejects blank, spaced and incomplete addresses", () => {
  assert.equal(normalizePreviewEmail("  Person@Example.com "), "person@example.com");
  assert.equal(normalizePreviewEmail("not-an-email"), null);
  assert.equal(normalizePreviewEmail("a @b.co"), null);
  assert.equal(normalizePreviewEmail(""), null);
  assert.equal(normalizePreviewEmail(42), null);
});

test("teaser response is one idea and does not include the other matches", async () => {
  const ideas = previewIdeas(answers);
  assert.ok(ideas.length > 1);
  const result = await handlePreviewTeaser(request({ answers }), {
    store: createRateLimitStore(),
    now: 1_000,
  });

  assert.equal(result.status, 200);
  const body = JSON.stringify(result.body);
  assert.match(body, new RegExp(ideas[0]?.name ?? "missing"));
  for (const hidden of ideas.slice(1)) {
    assert.equal(body.includes(hidden.name), false);
  }
  assert.equal(body.includes("actions"), false);
  assert.equal(body.includes("milestones"), false);
  assert.equal("matches" in result.body, false);
  assert.deepEqual(Object.keys(result.body.teaser as object).sort(), ["name", "why"]);
});

test("unlock returns the preview Top 3 and still succeeds when logging fails", async () => {
  const ideas = previewIdeas(answers);
  let posted: PreviewSignupRecord | null = null;
  const result = await handlePreviewUnlock(
    request({ email: "Reader@Example.com", answers, company_website: "" }),
    {
      store: createRateLimitStore(),
      now: Date.parse("2026-12-06T00:00:00.000Z"),
      logSignup: async (record) => {
        posted = record;
        return { ok: false, reason: "sheets_unavailable" };
      },
    },
  );

  assert.equal(result.status, 200);
  assert.equal(result.body.logged, "failed");
  assert.deepEqual(
    (result.body.matches as { name: string }[]).map((match) => match.name),
    ideas.map((idea) => idea.name),
  );
  assert.equal(posted?.email, "reader@example.com");
  assert.equal(posted?.recordType, "preview_signup");
  assert.equal(posted?.source, "free_preview");
  assert.equal(posted?.teaser?.name, ideas[0]?.name);
  assert.equal(posted?.marketingConsent, false);
  assert.equal(JSON.stringify(result.body).includes("actions"), false);
});

test("a ticked tips box is logged as marketingConsent true", async () => {
  let posted: PreviewSignupRecord | null = null;
  const result = await handlePreviewUnlock(
    request({
      email: "reader@example.com",
      answers,
      marketingConsent: true,
      company_website: "",
    }),
    {
      store: createRateLimitStore(),
      now: 2_000,
      logSignup: async (record) => {
        posted = record;
        return { ok: true, skipped: true };
      },
    },
  );

  assert.equal(result.status, 200);
  assert.equal(posted?.marketingConsent, true);
});

test("honeypot submissions are ignored and not logged", async () => {
  let called = false;
  const ideas = previewIdeas(answers);
  const result = await handlePreviewUnlock(
    request({
      email: "reader@example.com",
      answers,
      company_website: "https://spam.test",
    }),
    {
      store: createRateLimitStore(),
      now: 1_000,
      logSignup: async () => {
        called = true;
        return { ok: true };
      },
    },
  );

  assert.equal(result.status, 200);
  assert.equal(result.body.ignored, true);
  assert.equal(called, false);
  assert.equal(JSON.stringify(result.body).includes(ideas[0]?.name ?? "missing"), false);
});

test("invalid email does not log or reveal matches", async () => {
  let called = false;
  const result = await handlePreviewUnlock(
    request({ email: "nope", answers }),
    {
      store: createRateLimitStore(),
      now: 1_000,
      logSignup: async () => {
        called = true;
        return { ok: true };
      },
    },
  );

  assert.equal(result.status, 400);
  assert.equal(called, false);
  assert.equal("matches" in result.body, false);
});

test("unlock rate limit blocks a burst from one address", async () => {
  const store = createRateLimitStore();
  const now = 5_000;
  let calls = 0;
  for (let attempt = 0; attempt < 8; attempt += 1) {
    const result = await handlePreviewUnlock(
      request({ email: `person${attempt}@example.com`, answers }, "198.51.100.8"),
      {
        store,
        now,
        logSignup: async () => {
          calls += 1;
          return { ok: true, skipped: true };
        },
      },
    );
    assert.equal(result.status, 200);
  }

  const blocked = await handlePreviewUnlock(
    request({ email: "extra@example.com", answers }, "198.51.100.8"),
    {
      store,
      now,
      logSignup: async () => {
        calls += 1;
        return { ok: true };
      },
    },
  );
  assert.equal(blocked.status, 429);
  assert.equal(calls, 8);
});
