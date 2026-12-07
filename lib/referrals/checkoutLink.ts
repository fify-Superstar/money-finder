import {
  getCustomerPremiumStartHref,
  getCustomerStartHref,
  getStripeHandoffConfig,
  type StripePaymentHandoffConfig,
} from "../payment/handoff.ts";
import { normalizeReferralCode, resolveReferralCode } from "./code.ts";

/** Stripe Payment Link parameter that lands on Checkout Session.client_reference_id. */
export const STRIPE_CLIENT_REFERENCE_PARAM = "client_reference_id";

/**
 * Add client_reference_id to an https Payment Link.
 * Existing query parameters, including any promo code already on the URL, stay put.
 * An invalid or missing code returns the URL unchanged.
 */
export function withClientReferenceId(
  paymentLinkUrl: string,
  referralCode: string | null | undefined,
): string {
  const code = normalizeReferralCode(referralCode);
  if (!code) {
    return paymentLinkUrl;
  }

  let url: URL;
  try {
    url = new URL(paymentLinkUrl);
  } catch {
    return paymentLinkUrl;
  }
  if (url.protocol !== "https:") {
    return paymentLinkUrl;
  }

  url.searchParams.set(STRIPE_CLIENT_REFERENCE_PARAM, code);
  return url.toString();
}

/**
 * Attribute a href only when it is exactly the given Payment Link.
 * Demo mode (/assessment) and any other URL are returned unchanged.
 */
function attributedCheckoutHref(
  href: string,
  paymentLinkUrl: string | null,
  referralCode: string | null | undefined,
): string {
  if (!paymentLinkUrl || href !== paymentLinkUrl) {
    return href;
  }
  return withClientReferenceId(href, referralCode);
}

/** Attribute only the A$47 standard Payment Link. */
export function attributedStandardCheckoutHref(
  href: string,
  paymentLinkUrl: string | null,
  referralCode: string | null | undefined,
): string {
  return attributedCheckoutHref(href, paymentLinkUrl, referralCode);
}

/** Attribute only the A$97 Premium Payment Link. */
export function attributedPremiumCheckoutHref(
  href: string,
  paymentLinkUrl: string | null,
  referralCode: string | null | undefined,
): string {
  return attributedCheckoutHref(href, paymentLinkUrl, referralCode);
}

export function referralQueryValues(
  ref: string | string[] | undefined,
): string[] {
  if (ref == null) {
    return [];
  }
  return Array.isArray(ref) ? ref : [ref];
}

export function standardHrefForVisit(
  ref: string | string[] | undefined,
  cookieValue: string | undefined,
  config: StripePaymentHandoffConfig = getStripeHandoffConfig(),
): string {
  const code = resolveReferralCode(referralQueryValues(ref), cookieValue);
  return attributedStandardCheckoutHref(
    getCustomerStartHref(config),
    config.paymentLinkUrl,
    code,
  );
}

/**
 * The A$97 Premium link gets the same creator code as the A$47 link:
 * ?ref= on this visit wins, then the mf_ref cookie. No code, no change.
 */
export function premiumHrefForVisit(
  ref?: string | string[] | undefined,
  cookieValue?: string | undefined,
  config: StripePaymentHandoffConfig = getStripeHandoffConfig(),
): string {
  const code = resolveReferralCode(referralQueryValues(ref), cookieValue);
  return attributedPremiumCheckoutHref(
    getCustomerPremiumStartHref(config),
    config.premiumPaymentLinkUrl,
    code,
  );
}
