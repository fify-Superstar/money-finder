import { PaymentClickTracker } from "@/components/marketing/PaymentClickTracker";
import { MoneyBackPromise } from "@/components/marketing/MoneyBackPromise";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { PREMIUM_TIER_FOR_SALE } from "@/lib/payment/handoff";

type PricingTiersProps = {
  standardHref: string;
  premiumHref?: string | null;
  paymentLinked: boolean;
  id?: string;
};

export function PricingTiers({
  standardHref,
  premiumHref = null,
  paymentLinked,
  id,
}: PricingTiersProps) {
  const offeredPremiumHref =
    PREMIUM_TIER_FOR_SALE && premiumHref ? premiumHref : null;
  const checkoutNote = paymentLinked
    ? "Pay securely with Stripe → complete the assessment → see your matches. Matches are not a promise of income."
    : "Pre-launch private demo. Nothing is charged. Matches are not a promise of income.";

  return (
    <div id={id} className={id ? "scroll-mt-24" : undefined}>
      <div className={offeredPremiumHref ? undefined : "mx-auto max-w-xl"}>
        <p className="text-sm font-medium uppercase tracking-[0.16em] text-copper">
          {offeredPremiumHref
            ? "Two ways to get your Money Map"
            : "Get your Money Map"}
        </p>
        <div
          className={
            offeredPremiumHref
              ? "mt-5 grid gap-6 lg:grid-cols-2 lg:items-stretch"
              : "mt-5"
          }
        >
          <Card
            elevated
            className={
              offeredPremiumHref
                ? "flex h-full flex-col"
                : "flex h-full flex-col border-moss/35 bg-cream"
            }
          >
            <p className="text-sm font-medium uppercase tracking-[0.16em] text-muted">
              {offeredPremiumHref ? "Standard" : "Assessment"}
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
                location={id ?? "homepage_repeat"}
              >
                <Button
                  href={standardHref}
                  variant={offeredPremiumHref ? "secondary" : "primary"}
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

          {offeredPremiumHref ? (
            <Card
              elevated
              className="flex h-full flex-col border-moss/35 bg-cream"
            >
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
                Same assessment and engine — then a human reviews your answers and
                writes the first month around your Rank 1 fit.
              </p>
              <ul className="mt-6 space-y-3 text-sm leading-relaxed">
                <li>Human-in-the-loop review of your diagnostic</li>
                <li>Tailored 7-day action path, written day-by-day</li>
                <li>Tailored 30-day milestone tracker</li>
              </ul>
              <div className="mt-8 flex flex-1 flex-col justify-end gap-4">
                <PaymentClickTracker
                  tier="premium"
                  location={id ?? "homepage_repeat"}
                >
                  <Button href={offeredPremiumHref} fullWidth size="lg">
                    Get the A$97 Personal Money Map
                  </Button>
                </PaymentClickTracker>
                <p className="text-sm leading-relaxed text-muted">{checkoutNote}</p>
              </div>
            </Card>
          ) : null}
        </div>
        <p className="mt-5 max-w-[650px] text-sm leading-relaxed text-muted">
          These are ranked fits based on your answers, not a promise of income.{" "}
          {offeredPremiumHref
            ? "Neither tier guarantees income, clients, or work."
            : "It does not guarantee income, clients, or work."}
        </p>
      </div>
    </div>
  );
}
