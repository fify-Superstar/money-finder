/**
 * Appends a free-preview signup to the same HTTPS logger as purchases.
 *
 * The JSON includes recordType "preview_signup" so the receiving Apps Script
 * can write a separate tab. This module does not write the purchase tab.
 * Logging failure is returned, never thrown.
 */

import type { PreviewAnswers } from "../preview/questions.ts";
import type { PreviewIdea } from "../preview/matchPreview.ts";
import {
  postJsonToSheetLog,
  type EnvLike,
  type FetchLike,
  type PurchaseLogResult,
} from "./logPurchase.ts";

export const PREVIEW_SIGNUP_RECORD_TYPE = "preview_signup";
export const PREVIEW_SIGNUP_SOURCE = "free_preview";

export type PreviewSignupRecord = {
  recordType: typeof PREVIEW_SIGNUP_RECORD_TYPE;
  loggedAt: string;
  email: string;
  source: typeof PREVIEW_SIGNUP_SOURCE;
  answers: PreviewAnswers;
  teaser: {
    name: string;
    why: string;
  } | null;
  marketingConsent: boolean;
};

export function buildPreviewSignupRecord(input: {
  loggedAt: string;
  email: string;
  answers: PreviewAnswers;
  teaser: PreviewIdea | null;
  marketingConsent: boolean;
}): PreviewSignupRecord {
  return {
    recordType: PREVIEW_SIGNUP_RECORD_TYPE,
    loggedAt: input.loggedAt,
    email: input.email,
    source: PREVIEW_SIGNUP_SOURCE,
    answers: {
      goal: input.answers.goal,
      time: input.answers.time,
      skill: input.answers.skill,
      budget: input.answers.budget,
    },
    teaser: input.teaser
      ? { name: input.teaser.name, why: input.teaser.why }
      : null,
    marketingConsent: input.marketingConsent === true,
  };
}

export async function logPreviewSignupToGoogleSheet(
  record: PreviewSignupRecord,
  env: EnvLike = process.env,
  fetchImpl: FetchLike = fetch,
): Promise<PurchaseLogResult> {
  return postJsonToSheetLog(record, env, fetchImpl);
}
