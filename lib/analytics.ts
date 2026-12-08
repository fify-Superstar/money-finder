type AnalyticsWindow = Window & { dataLayer?: unknown[] };

/** Queue events even before the Google script has loaded. Never block checkout. */
export function sendAnalyticsEvent(name: string, parameters: Record<string, unknown>) {
  try {
    const target = window as AnalyticsWindow;
    target.dataLayer = target.dataLayer || [];
    function enqueue(...args: unknown[]) {
      void args;
      // Google gtag expects the arguments object, rather than an array.
      // eslint-disable-next-line prefer-rest-params
      target.dataLayer!.push(arguments);
    }
    // transport_type "beacon" lets the hit finish even when the click navigates away to Stripe.
    enqueue("event", name, { transport_type: "beacon", ...parameters, send_to: "G-4BR3XEQRF0" });
  } catch {
    // Analytics is optional; the customer journey must continue.
  }
}
