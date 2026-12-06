import Link from "next/link";
import { MoneyBackPromise } from "@/components/marketing/MoneyBackPromise";
import { SampleMoneyMap } from "@/components/marketing/SampleMoneyMap";
import { RelatedGuides } from "@/components/marketing/RelatedGuides";
import { WhoItsFor } from "@/components/marketing/WhoItsFor";
import { Container } from "@/components/layout/Container";
import { Button } from "@/components/ui/Button";
import {
  heroChips,
  quizAnswerLines,
  warmConstraints,
  type SideIncomePersona,
} from "@/lib/marketing/sideIncomePersonas";
import { business, filled } from "@/lib/site/business";
import { sideIncomeJsonLdMarkup } from "@/lib/site/sideIncomeJsonLd";

function PricingCta({ location }: { location: "hero" | "closing" }) {
  return (
    <div className={location === "hero" ? "mt-5" : "mt-7"}>
      <Button href="/#pricing" size="lg" className="w-full sm:w-auto">
        Get your Money Map — A$47
      </Button>
      <MoneyBackPromise className="mt-3 text-sm leading-relaxed text-muted" />
      <p className="mt-2 text-xs leading-relaxed text-muted">
        One-time payment. Ranked fits, not a promise of income.
      </p>
    </div>
  );
}

export function SideIncomePage({ persona }: { persona: SideIncomePersona }) {
  const chips = heroChips(persona.answers);
  const constraints = warmConstraints(persona.answers);
  const quizLines = quizAnswerLines(persona.answers);
  const topCount = persona.map.matches.length;

  return (
    <div className="persona-page">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: sideIncomeJsonLdMarkup(persona) }}
      />
      <section className="premium-hero">
        <Container className="relative pt-5 pb-8 sm:pt-10 sm:pb-14">
          <p className="premium-eyebrow">
            <span className="inline-block h-2 w-2 rounded-full bg-mint" />
            FICTIONAL EXAMPLE · {persona.audienceLabel.toUpperCase()}
          </p>
          <h1 className="mt-3 max-w-3xl text-[clamp(1.75rem,7.2vw,3.25rem)] font-medium leading-[1.08] tracking-[-0.04em]">
            {persona.headline}
          </h1>
          <p className="mt-3 max-w-xl text-base leading-relaxed text-muted sm:text-lg">
            {persona.lede}
          </p>
          <ul className="mt-4 flex flex-wrap gap-2">
            {chips.map((chip) => (
              <li
                key={chip}
                className="rounded-full border border-line px-3 py-1.5 text-xs text-muted"
              >
                {chip}
              </li>
            ))}
          </ul>
          <PricingCta location="hero" />
        </Container>
      </section>

      <section aria-labelledby="constraints-heading" className="scroll-mt-24">
        <Container className="py-12 sm:py-16">
          <p className="premium-eyebrow">THE WEEK THIS EXAMPLE IS WORKING AROUND</p>
          <h2 id="constraints-heading" className="premium-heading mt-4">
            {persona.name}&apos;s real limits, on a fictional quiz.
          </h2>
          <div className="mt-5 max-w-2xl space-y-4 leading-relaxed text-muted">
            {persona.story.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
          <dl className="mt-8 max-w-2xl divide-y divide-line border-y border-line">
            {constraints.map((line) => (
              <div
                key={line.label}
                className="grid gap-1 py-3 sm:grid-cols-[11rem_1fr] sm:gap-4 sm:py-4"
              >
                <dt className="text-xs font-medium uppercase tracking-[0.16em] text-mint-glow">
                  {line.label}
                </dt>
                <dd className="text-sm leading-relaxed break-words">{line.detail}</dd>
              </div>
            ))}
          </dl>
          {persona.answers.assets.trim() ? (
            <figure className="mt-6 max-w-2xl">
              <figcaption className="text-xs font-medium uppercase tracking-[0.16em] text-muted">
                What {persona.name} typed about what they already have
              </figcaption>
              <blockquote className="mt-2 border-l-2 border-mint pl-4 text-sm leading-relaxed text-muted">
                {persona.answers.assets.trim()}
              </blockquote>
            </figure>
          ) : null}
          <details className="group mt-6 max-w-2xl border-y border-line">
            <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 py-3 text-sm font-medium [&::-webkit-details-marker]:hidden">
              Quiz answers, word for word
              <span
                aria-hidden="true"
                className="text-xl text-mint group-open:rotate-45"
              >
                +
              </span>
            </summary>
            <dl className="space-y-3 pb-4">
              {quizLines.map((line) => (
                <div key={line.label}>
                  <dt className="text-xs uppercase tracking-[0.16em] text-muted">
                    {line.label}
                  </dt>
                  <dd className="mt-1 text-sm leading-relaxed break-words">
                    {line.detail}
                  </dd>
                </div>
              ))}
            </dl>
            <p className="pb-4 text-xs leading-relaxed text-muted">
              The email answer is not shown. These are options and scales the
              quiz actually collects.
            </p>
          </details>
        </Container>
      </section>

      <section
        id="sample"
        aria-labelledby="sample-heading"
        className="scroll-mt-24 border-y border-line bg-cream"
      >
        <Container className="py-12 sm:py-16">
          <p className="premium-eyebrow">FICTIONAL EXAMPLE MONEY MAP</p>
          <h2 id="sample-heading" className="premium-heading mt-4">
            What the matcher builds for {persona.name}.
          </h2>
          <p className="mt-4 max-w-2xl leading-relaxed text-muted">
            This is not a customer result. It is the Money Finder matcher, the
            same one a paid Money Map uses, run on the answers above. The
            matcher scored {persona.evaluatedCount} ideas. {persona.eligibleCount}{" "}
            passed the hard limits on time, budget, risk, and ideas blocked by
            what they asked to avoid.
            {topCount === 0
              ? " None of them ranked."
              : topCount === 1
                ? " This is the one that ranked."
                : ` These are the top ${topCount}.`}
          </p>
          <blockquote className="mt-6 max-w-2xl border-l-2 border-mint pl-4 text-sm leading-relaxed text-muted">
            <p className="text-xs font-medium uppercase tracking-[0.16em] text-mint-glow">
              What the matcher wrote about this situation
            </p>
            <p className="mt-2">{persona.map.situation}</p>
          </blockquote>
          <div className="mt-8">
            <SampleMoneyMap map={persona.map} />
          </div>
          <p className="mt-4 max-w-2xl text-xs leading-relaxed text-muted">
            Fictional example. Dollar figures are advertised rates and costs in
            Australia, before tax. Fit scores measure how well an idea matches
            these answers. They are not a promise of income.
          </p>
        </Container>
      </section>

      <section aria-labelledby="how-heading" className="scroll-mt-24">
        <Container className="py-12 sm:py-16">
          <p className="premium-eyebrow">THE A$47 MONEY MAP</p>
          <h2 id="how-heading" className="premium-heading mt-4">
            How yours is made.
          </h2>
          <p className="mt-4 max-w-2xl leading-relaxed text-muted">
            A$47 is a one-time payment for the automated Money Map. There is no
            subscription. Your result depends on your answers, not on{" "}
            {persona.name}&apos;s.
          </p>
          <ol className="mt-8 grid gap-4 md:grid-cols-3">
            {[
              [
                "01",
                "Pay A$47 once",
                "Checkout is on the homepage pricing section. Stripe takes the payment.",
              ],
              [
                "02",
                "Answer 12 questions",
                "Hours, budget, skills, how you like to work, what you already have, and what you want to avoid. Desired income is optional.",
              ],
              [
                "03",
                "Read your top three",
                "The matcher ranks fits, explains them, and sizes a first week to the hours and budget you named.",
              ],
            ].map(([step, title, body]) => (
              <li key={step} className="premium-panel">
                <p className="text-sm text-mint-glow">{step}</p>
                <h3 className="mt-6 text-xl tracking-tight">{title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-muted">{body}</p>
              </li>
            ))}
          </ol>
          <div className="mt-8 max-w-2xl space-y-4 text-sm leading-relaxed text-muted">
            <p>
              The map stays in this browser for that paid checkout. Closing the
              tab does not delete it. It is not emailed, and another device will
              not have it.
            </p>
            <p>
              Scores measure fit with your answers. Money Finder is not
              financial advice, tax advice, or a job placement. What you earn
              depends on your circumstances, effort, skills, and demand.
            </p>
          </div>
          {filled(business.refundPolicy) ? (
            <div className="mt-8 max-w-2xl">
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
          <PricingCta location="closing" />
        </Container>
      </section>
      <WhoItsFor excludeSlug={persona.slug} />
      <RelatedGuides />
    </div>
  );
}
