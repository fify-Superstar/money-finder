import { createHash, timingSafeEqual } from "node:crypto";

export const ADMIN_REPORT_COOKIE = "mf_admin_report";
export const ADMIN_REPORT_MAX_AGE_SECONDS = 60 * 60 * 12;

export type EnvLike = Record<string, string | undefined>;

export function readAdminToken(env: EnvLike = process.env): string | null {
  const token = env.ADMIN_REPORT_TOKEN?.trim() ?? "";
  return token || null;
}

/** Compare a supplied password or cookie with ADMIN_REPORT_TOKEN. */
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
  return tokenMatches(cookieValue, readAdminToken(env) ?? undefined);
}
