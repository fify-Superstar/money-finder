import { REFERRAL_QUERY_PARAM } from "../share/referral.ts";

export { REFERRAL_QUERY_PARAM };

/** First-party cookie. Last valid ?ref= overwrites it. */
export const REFERRAL_COOKIE_NAME = "mf_ref";

/** 30 days, in seconds. */
export const REFERRAL_COOKIE_MAX_AGE_SECONDS = 30 * 24 * 60 * 60;

/**
 * Creator codes: lowercase letters, digits, and hyphens, 1–32 characters.
 * Callers lowercase and trim before this test.
 */
export const REFERRAL_CODE_PATTERN = /^[a-z0-9-]{1,32}$/;

export type ReferralCookieAttributes = {
  maxAge: number;
  path: "/";
  sameSite: "lax";
  httpOnly: true;
  secure: boolean;
};

/**
 * Accept a creator code. Uppercase is folded to lowercase.
 * Anything else (spaces, symbols, over 32 characters) is ignored.
 */
export function normalizeReferralCode(
  raw: string | null | undefined,
): string | null {
  if (typeof raw !== "string") {
    return null;
  }
  const code = raw.trim().toLowerCase();
  if (!REFERRAL_CODE_PATTERN.test(code)) {
    return null;
  }
  return code;
}

/** Last valid value in the list wins, so a repeated ?ref= uses the latest one. */
export function referralCodeFromQueryValues(
  values: readonly string[],
): string | null {
  let found: string | null = null;
  for (const value of values) {
    const code = normalizeReferralCode(value);
    if (code) {
      found = code;
    }
  }
  return found;
}

/**
 * This request's ?ref= wins when it is valid.
 * An invalid ?ref= leaves the stored cookie in place.
 */
export function resolveReferralCode(
  queryValues: readonly string[],
  cookieValue: string | null | undefined,
): string | null {
  const fromQuery = referralCodeFromQueryValues(queryValues);
  if (fromQuery) {
    return fromQuery;
  }
  return normalizeReferralCode(cookieValue);
}

export function referralCookieAttributes(
  secure: boolean,
): ReferralCookieAttributes {
  return {
    maxAge: REFERRAL_COOKIE_MAX_AGE_SECONDS,
    path: "/",
    sameSite: "lax",
    httpOnly: true,
    secure,
  };
}

type CookieSetter = {
  cookies: {
    set: (
      name: string,
      value: string,
      options: ReferralCookieAttributes,
    ) => void;
  };
};

/**
 * Store a valid ?ref= for 30 days. Invalid values do not clear an existing cookie.
 * Setting the cookie again is how a later click replaces the previous code.
 */
export function applyReferralCookie(
  response: CookieSetter,
  refValues: readonly string[],
  secure: boolean,
): void {
  const code = referralCodeFromQueryValues(refValues);
  if (!code) {
    return;
  }
  response.cookies.set(
    REFERRAL_COOKIE_NAME,
    code,
    referralCookieAttributes(secure),
  );
}
