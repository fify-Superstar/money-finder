import { isValidEmail } from "../assessment/engine.ts";
import {
  logPreviewSignupToGoogleSheet,
  buildPreviewSignupRecord,
  type PreviewSignupRecord,
} from "../sheets/logPreviewSignup.ts";
import type { EnvLike, FetchLike, PurchaseLogResult } from "../sheets/logPurchase.ts";
import { previewIdeas, previewTeaser, type PreviewIdea } from "./matchPreview.ts";
import { parsePreviewAnswers, type PreviewAnswers } from "./questions.ts";
import {
  clientRateLimitKey,
  takeRateLimit,
  type RateLimitStore,
} from "./rateLimit.ts";

const MAX_BODY_CHARS = 8_000;
const WINDOW_MS = 10 * 60 * 1000;
const TEASER_LIMIT = 20;
const UNLOCK_LIMIT = 8;
const EMAIL_LIMIT = 3;

export type PreviewHandlerResult = {
  status: number;
  body: Record<string, unknown>;
  headers?: Record<string, string>;
};

type HandlerDeps = {
  store: RateLimitStore;
  now?: number;
  env?: EnvLike;
  fetchImpl?: FetchLike;
  logSignup?: (
    record: PreviewSignupRecord,
    env?: EnvLike,
    fetchImpl?: FetchLike,
  ) => Promise<PurchaseLogResult>;
};

export function normalizePreviewEmail(value: unknown): string | null {
  if (typeof value !== "string") {
    return null;
  }

  const email = value.trim().toLowerCase();
  if (email.length < 3 || email.length > 254) {
    return null;
  }
  if (/[\s]/.test(email)) {
    return null;
  }
  if (!isValidEmail(email)) {
    return null;
  }
  return email;
}

function tooMany(retryAfterSeconds: number, message: string): PreviewHandlerResult {
  return {
    status: 429,
    headers: { "retry-after": String(retryAfterSeconds) },
    body: { ok: false, error: message },
  };
}

async function readJson(
  request: Request,
): Promise<{ ok: true; value: unknown } | { ok: false; result: PreviewHandlerResult }> {
  const raw = await request.text();
  if (raw.length > MAX_BODY_CHARS) {
    return {
      ok: false,
      result: {
        status: 400,
        body: { ok: false, error: "That submission is too large." },
      },
    };
  }

  try {
    return { ok: true, value: raw ? JSON.parse(raw) : null };
  } catch {
    return {
      ok: false,
      result: {
        status: 400,
        body: { ok: false, error: "Those answers could not be read." },
      },
    };
  }
}

function answersFromBody(value: unknown): PreviewAnswers | null {
  if (typeof value !== "object" || value === null) {
    return null;
  }
  return parsePreviewAnswers((value as { answers?: unknown }).answers);
}

export async function handlePreviewTeaser(
  request: Request,
  deps: HandlerDeps,
): Promise<PreviewHandlerResult> {
  const now = deps.now ?? Date.now();
  const limit = takeRateLimit(
    deps.store,
    `teaser:${clientRateLimitKey(request)}`,
    TEASER_LIMIT,
    WINDOW_MS,
    now,
  );
  if (!limit.allowed) {
    return tooMany(
      limit.retryAfterSeconds,
      "Too many preview requests. Please wait a few minutes and try again.",
    );
  }

  const parsed = await readJson(request);
  if (!parsed.ok) {
    return parsed.result;
  }

  const answers = answersFromBody(parsed.value);
  if (!answers) {
    return {
      status: 400,
      body: { ok: false, error: "Choose an answer for each question." },
    };
  }

  const teaser = previewTeaser(answers);
  return {
    status: 200,
    body: {
      ok: true,
      teaser: teaser ? { name: teaser.name, why: teaser.why } : null,
    },
  };
}

function readMarketingConsent(value: unknown): boolean {
  if (typeof value !== "object" || value === null) {
    return false;
  }
  return (value as { marketingConsent?: unknown }).marketingConsent === true;
}

function honeypotTripped(value: unknown): boolean {
  if (typeof value !== "object" || value === null) {
    return false;
  }
  const honeypot = (value as { company_website?: unknown }).company_website;
  return typeof honeypot === "string" ? honeypot.trim().length > 0 : honeypot != null;
}

export async function handlePreviewUnlock(
  request: Request,
  deps: HandlerDeps,
): Promise<PreviewHandlerResult> {
  const now = deps.now ?? Date.now();
  const key = clientRateLimitKey(request);
  const ipLimit = takeRateLimit(
    deps.store,
    `unlock:${key}`,
    UNLOCK_LIMIT,
    WINDOW_MS,
    now,
  );
  if (!ipLimit.allowed) {
    return tooMany(
      ipLimit.retryAfterSeconds,
      "Too many unlock attempts. Please wait a few minutes and try again.",
    );
  }

  const parsed = await readJson(request);
  if (!parsed.ok) {
    return parsed.result;
  }

  if (honeypotTripped(parsed.value)) {
    return { status: 200, body: { ok: true, ignored: true } };
  }

  const answers = answersFromBody(parsed.value);
  if (!answers) {
    return {
      status: 400,
      body: { ok: false, error: "Choose an answer for each question." },
    };
  }

  const email = normalizePreviewEmail(
    typeof parsed.value === "object" && parsed.value !== null
      ? (parsed.value as { email?: unknown }).email
      : null,
  );
  if (!email) {
    return {
      status: 400,
      body: { ok: false, error: "Enter a valid email address." },
    };
  }

  const emailLimit = takeRateLimit(
    deps.store,
    `unlock-email:${email}`,
    EMAIL_LIMIT,
    WINDOW_MS,
    now,
  );
  if (!emailLimit.allowed) {
    return tooMany(
      emailLimit.retryAfterSeconds,
      "That email was just submitted. Please wait a few minutes and try again.",
    );
  }

  const ideas = previewIdeas(answers);
  const teaser = ideas[0] ?? null;
  const marketingConsent = readMarketingConsent(parsed.value);
  const record = buildPreviewSignupRecord({
    loggedAt: new Date(now).toISOString(),
    email,
    answers,
    teaser,
    marketingConsent,
  });

  const logSignup = deps.logSignup ?? logPreviewSignupToGoogleSheet;
  let logged: PurchaseLogResult;
  try {
    logged = await logSignup(record, deps.env, deps.fetchImpl);
  } catch {
    logged = { ok: false, reason: "sheets_unavailable" };
  }

  const loggedState = !logged.ok
    ? "failed"
    : logged.skipped
      ? "skipped"
      : "saved";

  return {
    status: 200,
    body: {
      ok: true,
      logged: loggedState,
      teaser: publicIdea(teaser),
      matches: ideas.map(publicIdea),
    },
  };
}

function publicIdea(idea: PreviewIdea | null): { rank: number; name: string; why: string } | null {
  if (!idea) {
    return null;
  }
  return { rank: idea.rank, name: idea.name, why: idea.why };
}
