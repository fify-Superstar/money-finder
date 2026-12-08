/** Tracking label for the pricing buttons. An explicit label wins, then the section id, then a fallback. */
export function pricingTrackingLocation(options: {
  id?: string;
  trackingLocation?: string;
}): string {
  return options.trackingLocation ?? options.id ?? "homepage_repeat";
}

/** The sticky mobile purchase bar steps aside while any marked buy section is on screen. */
export function purchaseBarShouldHide(
  sectionsInView: ReadonlyArray<boolean>,
): boolean {
  return sectionsInView.some(Boolean);
}
