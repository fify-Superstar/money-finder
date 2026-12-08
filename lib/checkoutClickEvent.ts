export type CheckoutTier = "standard" | "premium";

export const CHECKOUT_PRICE_AUD: Record<CheckoutTier, number> = {
  standard: 47,
  premium: 97,
};

const STRIPE_CHECKOUT_HOST = "buy.stripe.com";
const CLIENT_REFERENCE_PARAM = "client_reference_id";

/** A link that leaves the site for a Stripe Payment Link. Anything else is not a checkout click. */
export function parseStripeCheckoutHref(href: string): URL | null {
  try {
    const url = new URL(href);
    if (url.protocol !== "https:" || url.hostname !== STRIPE_CHECKOUT_HOST) {
      return null;
    }
    return url;
  } catch {
    return null;
  }
}

/**
 * Build the GA4 `begin_checkout` parameters for a click on a Stripe checkout link.
 * Returns null when the link is not a Stripe Payment Link.
 * Sends only whether a creator code is present (has_ref), never the code,
 * the full URL, or any buyer detail.
 */
export function buildCheckoutClickParameters(
  href: string,
  tier: CheckoutTier,
  location: string,
  pagePath: string,
): Record<string, unknown> | null {
  const url = parseStripeCheckoutHref(href);
  if (!url) {
    return null;
  }
  const price = CHECKOUT_PRICE_AUD[tier];
  return {
    currency: "AUD",
    value: price,
    tier,
    location,
    page_path: pagePath,
    has_ref: url.searchParams.has(CLIENT_REFERENCE_PARAM),
    items: [
      {
        item_id: tier,
        item_name: `${tier} Money Map`,
        price,
        quantity: 1,
      },
    ],
  };
}
