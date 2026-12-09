import Link from "next/link";
import { Container } from "@/components/layout/Container";
import { PricingTiers } from "@/components/marketing/PricingTiers";
import { WhoItsFor } from "@/components/marketing/WhoItsFor";
import { ReferralCapture } from "@/components/share/ReferralCapture";
import { Button } from "@/components/ui/Button";
import {
  HOW_IT_WORKS_LOCATION,
  howItWorksFaqs,
  howItWorksHero,
  howItWorksLimits,
  howItWorksPreview,
  howItWorksQuestionTopics,
  howItWorksSteps,
  howItWorksStorage,
  howItWorksTierNote,
  howItWorksTiers,
} from "@/lib/marketing/howItWorks";
import { business, filled } from "@/lib/site/business";

type HowItWorksPageProps = {
  standardHref: string;
  premiumHref: string;
  paymentLinked: boolean;
};

export function HowItWorksPage({
  standardHref,
  premiumHref,
  paymentLinked,
}: HowItWorksPageProps) {
  return (
    <div className="premium-home">
      <ReferralCapture />
      <section className="premium-hero">
        <Container className="relative pt-5 pb-10 sm:pt-12 sm:pb-16">
          <p className="premium-eyebrow">
            <span className="inline-block h-2 w-2 rounded-full bg-mint" />{" "}
            {howItWorksHero.eyebrow}
          </p>
          <h1 className="mt-3 max-w-3xl text-[clamp(1.75rem,7.2vw,3.25rem)] font-medium leading-[1.08] tracking-[-0.04em]">
            {howItWorksHero.headline}
          </h1>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-muted sm:text-lg">
            {howItWorksHero.lede}
          </p>
          <ul className="mt-5 flex flex-wrap gap-2">
            {howItWorksHero.chips.map((chip) => (
              <li
                key={chip}
                className="rounded-full border border-line px-3 py-1.5 text-xs text-muted"
              >
                {chip}
              </li>
            ))}
          </ul>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button href="#pricing" size="lg">
              See pricing
            </Button>
            <Button href={howItWorksPreview.href} variant="secondary" size="lg">
              Try a free preview first
            </Button>
          </div>
          <p className="mt-4 text-xs text-muted">{howItWorksHero.note}</p>
        </Container>
      </section>

      <section aria-labelledby="steps-heading" className="scroll-mt-24">
        <Container className="py-12 sm:py-16">
          <p className="premium-eyebrow">FOUR STEPS</p>
          <h2 id="steps-heading" className="premium-heading mt-4">
            What happens, in order.
          </h2>
          <ol className="mt-8 grid gap-4 md:grid-cols-2">
            {howItWorksSteps.map((step) => (
              <li key={step.number} className="premium-panel">
                <p className="text-sm text-mint-glow">{step.number}</p>
                <h3 className="mt-4 text-xl tracking-tight">{step.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-muted">
                  {step.body}
                </p>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      <section
        aria-labelledby="questions-heading"
        className="scroll-mt-24 border-y border-line bg-cream"
      >
        <Container className="py-12 sm:py-16">
          <p className="premium-eyebrow">THE 12 QUESTIONS</p>
          <h2 id="questions-heading" className="premium-heading mt-4">
            What we ask you about.
          </h2>
          <ul className="mt-6 grid max-w-3xl gap-x-8 gap-y-2 text-sm leading-relaxed text-muted sm:grid-cols-2">
            {howItWorksQuestionTopics.map((topic) => (
              <li key={topic} className="flex gap-3">
                <span aria-hidden="true" className="text-mint">
                  ↗
                </span>
                {topic}
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <section aria-labelledby="inside-heading" className="scroll-mt-24">
        <Container className="py-12 sm:py-16">
          <p className="premium-eyebrow">WHAT YOU RECEIVE</p>
          <h2 id="inside-heading" className="premium-heading mt-4">
            Two ways to get your Money Map.
          </h2>
          <div className="mt-8 grid gap-4 md:grid-cols-2">
            {howItWorksTiers.map((tier) => (
              <article key={tier.name} className="premium-panel">
                <p className="text-xs font-medium uppercase tracking-[0.16em] text-mint-glow">
                  {tier.name}
                </p>
                <h3 className="mt-3 text-xl tracking-tight">{tier.title}</h3>
                <ul className="mt-4 space-y-3 text-sm leading-relaxed text-muted">
                  {tier.points.map((point) => (
                    <li key={point} className="flex gap-3">
                      <span aria-hidden="true" className="text-mint">
                        ↗
                      </span>
                      {point}
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
          <p className="mt-5 max-w-2xl text-sm leading-relaxed text-muted">
            {howItWorksTierNote}
          </p>
        </Container>
      </section>

      <section
        aria-labelledby="preview-heading"
        className="scroll-mt-24 border-y border-line bg-cream"
      >
        <Container className="py-12 sm:py-16">
          <p className="premium-eyebrow">FREE PREVIEW</p>
          <h2 id="preview-heading" className="premium-heading mt-4">
            {howItWorksPreview.title}
          </h2>
          <p className="mt-4 max-w-2xl leading-relaxed text-muted">
            {howItWorksPreview.body}
          </p>
          <p className="mt-4">
            <Link
              href={howItWorksPreview.href}
              className="inline-flex min-h-11 items-center text-mint-glow underline decoration-mint/50 underline-offset-4"
            >
              {howItWorksPreview.linkLabel}
            </Link>
          </p>
        </Container>
      </section>

      <section aria-labelledby="storage-heading" className="scroll-mt-24">
        <Container className="grid gap-10 py-12 sm:py-16 lg:grid-cols-2">
          <div>
            <p className="premium-eyebrow">YOUR MAP</p>
            <h2 id="storage-heading" className="premium-heading mt-4">
              {howItWorksStorage.title}
            </h2>
            <div className="mt-4 max-w-xl space-y-4 text-sm leading-relaxed text-muted">
              {howItWorksStorage.paragraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
          </div>
          <div>
            <p className="premium-eyebrow">STRAIGHT TALK</p>
            <h2 className="premium-heading mt-4">{howItWorksLimits.title}</h2>
            <div className="mt-4 max-w-xl space-y-4 text-sm leading-relaxed text-muted">
              {howItWorksLimits.paragraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
            {filled(business.refundPolicy) ? (
              <div className="mt-6 max-w-xl">
                <h3 className="text-xl tracking-tight">14-day money-back promise</h3>
                <p className="mt-3 text-sm leading-relaxed text-muted">
                  {business.refundPolicy.trim()}
                </p>
                <Link
                  href="/terms#refunds"
                  className="mt-3 inline-flex min-h-11 items-center underline hover:text-ink"
                >
                  Read the refund terms
                </Link>
              </div>
            ) : null}
          </div>
        </Container>
      </section>

      <section
        aria-labelledby="example-heading"
        className="scroll-mt-24 border-y border-line bg-cream"
      >
        <Container className="py-12 sm:py-16">
          <p className="premium-eyebrow">SEE ONE FIRST</p>
          <h2 id="example-heading" className="premium-heading mt-4">
            Look inside a fictional Money Map.
          </h2>
          <p className="mt-4 max-w-2xl leading-relaxed text-muted">
            The homepage shows how one fictional profile, Alex, becomes a
            ranked Top 3. Your map uses your own answers.
          </p>
          <p className="mt-4">
            <Link
              href="/#example"
              className="inline-flex min-h-11 items-center text-mint-glow underline decoration-mint/50 underline-offset-4"
            >
              See the fictional example
            </Link>
          </p>
        </Container>
      </section>

      <section id="pricing" className="scroll-mt-24">
        <Container className="py-12 sm:py-16">
          <div className="mb-9 text-center">
            <p className="premium-eyebrow">READY WHEN YOU ARE</p>
            <h2 className="premium-heading mt-4">Get your Money Map.</h2>
          </div>
          <PricingTiers
            trackingLocation={HOW_IT_WORKS_LOCATION}
            standardHref={standardHref}
            premiumHref={premiumHref}
            paymentLinked={paymentLinked}
          />
        </Container>
      </section>

      <section
        id="faq"
        aria-labelledby="faq-heading"
        className="border-y border-line bg-cream"
      >
        <Container className="grid gap-10 py-12 sm:py-16 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <p className="premium-eyebrow">A LITTLE MORE CLARITY</p>
            <h2 id="faq-heading" className="premium-heading mt-4">
              Good questions.
              <br />
              Straight answers.
            </h2>
          </div>
          <div className="divide-y divide-line border-y border-line">
            {howItWorksFaqs.map((item) => (
              <details key={item.question} className="group">
                <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-5 py-5 text-sm font-medium [&::-webkit-details-marker]:hidden">
                  {item.question}
                  <span
                    aria-hidden="true"
                    className="text-xl text-mint group-open:rotate-45"
                  >
                    +
                  </span>
                </summary>
                <p className="pb-5 text-sm leading-relaxed text-muted">
                  {item.answer}
                </p>
              </details>
            ))}
          </div>
        </Container>
      </section>

      <WhoItsFor showAll />
    </div>
  );
}
