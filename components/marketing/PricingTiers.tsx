import { PaymentClickTracker } from "@/components/marketing/PaymentClickTracker";
import { MoneyBackPromise } from "@/components/marketing/MoneyBackPromise";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { pricingTrackingLocation } from "@/lib/marketing/pricingLocation";
import { PREMIUM_CARD_VISIBLE } from "@/lib/site/premiumCard";

type PricingTiersProps = {
  standardHref: string;
  premiumHref: string;
  paymentLinked: boolean;
  id?: string;
  /** Label for checkout-click tracking. Defaults to the section id. */
  trackingLocation?: string;
};

export function PricingTiers({
  standardHref,
  premiumHref,
  paymentLinked,
  id,
  trackingLocation,
}: PricingTiersProps) {
  const location = pricingTrackingLocation({ id, trackingLocation });
  const checkoutNote = paymentLinked
    ? "Pay securely with Stripe → complete the assessment → see your matches. Matches are not a promise of income."
    : "Pre-launch private demo. Nothing is charged. Matches are not a promise of income.";

  return (
    <div id={id} className={id ? "scroll-mt-24" : undefined}>
      <p className="text-sm font-medium uppercase tracking-[0.16em] text-copper">
        {PREMIUM_CARD_VISIBLE
          ? "Two ways to get your Money Map"
          : "Get your Money Map"}
      </p>
      <div
        className={
          PREMIUM_CARD_VISIBLE
            ? "mt-5 grid gap-6 lg:grid-cols-2 lg:items-stretch"
            : "mt-5 grid gap-6"
        }
      >
        <Card elevated className="flex h-full flex-col">
          <p className="text-sm font-medium uppercase tracking-[0.16em] text-muted">
            Standard
          </p>
          <p className="mt-3 text-5xl font-medium tracking-tight text-ink">
            A$47{" "}
            <span className="text-sm font-normal tracking-normal text-muted">
              one-time
            </span>
          </p>
          <h3 className="mt-5 text-xl font-medium">Automated Money Map</h3>
          <p className="mt-2 leading-relaxed text-muted">
            After payment, answer 12 questions to receive your personalised Top
            3, with match scores, reasons and practical first actions.
          </p>
          <ul className="mt-6 space-y-3 text-sm leading-relaxed">
            <li>Ranked Top 3, scores, and why each one fits</li>
            <li>Standard first actions from the matching engine</li>
            <li>You plan the week yourself</li>
          </ul>
          <div className="mt-8 flex flex-1 flex-col justify-end gap-4">
            <PaymentClickTracker
              tier="standard"
              location={location}
            >
              <Button
                href={standardHref}
                variant="secondary"
                fullWidth
                size="lg"
              >
                Get my Money Map — A$47
              </Button>
            </PaymentClickTracker>
            <MoneyBackPromise />
            <p className="text-sm leading-relaxed text-muted">{checkoutNote}</p>
          </div>
        </Card>

        {PREMIUM_CARD_VISIBLE ? (
        <Card elevated className="flex h-full flex-col border-moss/35 bg-cream">
          <p className="text-sm font-medium uppercase tracking-[0.16em] text-moss">
            Recommended · Premium
          </p>
          <p className="mt-3 text-5xl font-medium tracking-tight text-ink">
            A$97{" "}
            <span className="text-sm font-normal tracking-normal text-muted">
              one-time
            </span>
          </p>
          <h3 className="mt-5 text-xl font-medium">Personal Money Map</h3>
          <p className="mt-2 leading-relaxed text-muted">
            Same assessment and Top 3. Then a 30-day plan, a starter kit, and
            an Australian setup checklist, written automatically from your
            answers.
          </p>
          <ul className="mt-6 space-y-3 text-sm leading-relaxed">
            <li>30-day plan for each of your Top 3, sized to your hours and budget</li>
            <li>Pricing guide, first-customer scripts, and listing copy</li>
            <li>
              Four weekly check-in prompts in your Money Map and PDF, not
              emailed
            </li>
          </ul>
          <div className="mt-8 flex flex-1 flex-col justify-end gap-4">
            <PaymentClickTracker
              tier="premium"
              location={location}
            >
              <Button href={premiumHref} fullWidth size="lg">
                Get the A$97 Personal Money Map
              </Button>
            </PaymentClickTracker>
            <p className="text-sm leading-relaxed text-muted">{checkoutNote}</p>
          </div>
        </Card>
        ) : null}
      </div>
      <p className="mt-5 max-w-[650px] text-sm leading-relaxed text-muted">
        These are ranked fits based on your answers, not a promise of income.
        Neither tier guarantees income, clients, or work.
      </p>
    </div>
  );
}
