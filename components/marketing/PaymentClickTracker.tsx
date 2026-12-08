"use client";

import type { ReactNode, MouseEvent } from "react";
import { sendAnalyticsEvent } from "@/lib/analytics";
import {
  buildCheckoutClickParameters,
  type CheckoutTier,
} from "@/lib/checkoutClickEvent";
import { track } from "@vercel/analytics";

export function PaymentClickTracker({ children, tier, location }: {
  children: ReactNode;
  tier: CheckoutTier;
  location: string;
}) {
  function handleClick(event: MouseEvent<HTMLDivElement>) {
    try {
      const target = event.target;
      if (!(target instanceof Element)) return;
      const anchor = target.closest("a");
      if (!anchor) return;
      // Only Stripe Payment Links count. Demo assessment links are not checkout clicks.
      // Never send the URL, the creator code itself, or any answers.
      const parameters = buildCheckoutClickParameters(
        anchor.href,
        tier,
        location,
        window.location.pathname,
      );
      if (!parameters) return;
      sendAnalyticsEvent("begin_checkout", parameters);
      track("payment_button_click", { tier, location });
    } catch {
      // Analytics must never prevent navigation to checkout.
    }
  }
  return (
    <div onClick={handleClick} onAuxClick={(event) => {
        // Middle-click opens checkout in a new tab; right-click does not.
        if (event.button === 1) handleClick(event);
      }}>
      {children}
    </div>
  );
}
