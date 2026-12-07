import { createHash, createHmac, timingSafeEqual } from "node:crypto";

export const ADMIN_REPORT_COOKIE = "mf_admin_report";
export const ADMIN_REPORT_MAX_AGE_SECONDS = 60 * 60 * 12;

export type EnvLike = Record<string, string | undefined>;

export function readAdminToken(env: EnvLike = process.env): string | null {
  const token = env.ADMIN_REPORT_TOKEN?.trim() ?? "";
  return token || null;
}

/** HMAC stored in the admin cookie. The raw report password is not stored. */
export function adminSessionValue(token: string): string {
  return createHmac("sha256", token).update("mf-admin-report").digest("base64url");
}

/** Compare a supplied password with ADMIN_REPORT_TOKEN. */
export function tokenMatches(
  provided: string | undefined,
  expected: string | undefined,
): boolean {
  const want = expected?.trim() ?? "";
  const got = provided?.trim() ?? "";
  if (!want || !got) {
    return false;
  }
  const a = createHash("sha256").update(got).digest();
  const b = createHash("sha256").update(want).digest();
  return timingSafeEqual(a, b);
}

export function adminCookieMatches(
  cookieValue: string | undefined,
  env: EnvLike = process.env,
): boolean {
  const token = readAdminToken(env);
  const got = cookieValue?.trim() ?? "";
  if (!token || !got) {
    return false;
  }
  const expected = adminSessionValue(token);
  const a = Buffer.from(got);
  const b = Buffer.from(expected);
  if (a.length !== b.length) {
    return false;
  }
  return timingSafeEqual(a, b);
}
