"use client";

import { useEffect, useState, type ReactNode } from "react";
import { purchaseBarShouldHide } from "@/lib/marketing/pricingLocation";

/**
 * Sticky mobile purchase bar. It steps aside while the pricing (or closing)
 * buy section is on screen, so it never covers those buttons.
 * Sections opt in with data-hide-purchase-bar.
 */
export function MobilePurchaseBar({ children }: { children: ReactNode }) {
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    const sections = Array.from(
      document.querySelectorAll<HTMLElement>("[data-hide-purchase-bar]"),
    );
    if (sections.length === 0 || typeof IntersectionObserver === "undefined") {
      return;
    }
    const inView = new Map<Element, boolean>();
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        inView.set(entry.target, entry.isIntersecting);
      }
      setHidden(purchaseBarShouldHide(Array.from(inView.values())));
    });
    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  return (
    <div
      className="mobile-purchase-bar"
      data-hidden={hidden ? "true" : undefined}
      aria-label="Get your Money Map"
      aria-hidden={hidden ? true : undefined}
    >
      {children}
    </div>
  );
}
