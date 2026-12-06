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
 * Attribute only the A$47 standard Payment Link.
 * Demo mode (/assessment) and the A$97 link are returned unchanged.
 */
export function attributedStandardCheckoutHref(
  href: string,
  paymentLinkUrl: string | null,
  referralCode: string | null | undefined,
): string {
  if (!paymentLinkUrl || href !== paymentLinkUrl) {
    return href;
  }
  return withClientReferenceId(href, referralCode);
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

/** The A$97 link never receives a referral parameter. */
export function premiumHrefForVisit(
  config: StripePaymentHandoffConfig = getStripeHandoffConfig(),
): string {
  return getCustomerPremiumStartHref(config);
}
