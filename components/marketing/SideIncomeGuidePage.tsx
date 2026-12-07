import Link from "next/link";
import { MoneyBackPromise } from "@/components/marketing/MoneyBackPromise";
import { RelatedGuides } from "@/components/marketing/RelatedGuides";
import { WhoItsFor } from "@/components/marketing/WhoItsFor";
import { Container } from "@/components/layout/Container";
import { Button } from "@/components/ui/Button";
import {
  plainParagraph,
  type GuideParagraph,
  type SideIncomeGuide,
} from "@/lib/marketing/sideIncomeGuides";
import { business, filled } from "@/lib/site/business";
import { sideIncomeGuideJsonLd } from "@/lib/site/sideIncomeJsonLd";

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

function RichParagraph({ parts }: { parts: GuideParagraph }) {
  return (
    <p>
      {parts.map((part, index) => {
        if (typeof part === "string") {
          return <span key={index}>{part}</span>;
        }
        const external = part.href.startsWith("http");
        if (!external) {
          return (
            <Link key={index} href={part.href} className="underline hover:text-ink">
              {part.text}
            </Link>
          );
        }
        return (
          <a
            key={index}
            href={part.href}
            className="underline hover:text-ink"
            target="_blank"
            rel="noopener noreferrer"
          >
            {part.text}
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        );
      })}
    </p>
  );
}

export function SideIncomeGuidePage({ guide }: { guide: SideIncomeGuide }) {
  const jsonLd = JSON.stringify(sideIncomeGuideJsonLd(guide)).replace(
    /</g,
    "\\u003c",
  );

  return (
    <div className="persona-page">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd }}
      />
      <section className="premium-hero">
        <Container className="relative pt-5 pb-8 sm:pt-10 sm:pb-14">
          <p className="premium-eyebrow">
            <span className="inline-block h-2 w-2 rounded-full bg-mint" />
            {guide.eyebrow}
          </p>
          <h1 className="mt-3 max-w-3xl text-[clamp(1.75rem,7.2vw,3.25rem)] font-medium leading-[1.08] tracking-[-0.04em]">
            {guide.headline}
          </h1>
          <p className="mt-3 max-w-xl text-base leading-relaxed text-muted sm:text-lg">
            {guide.lede}
          </p>
          <ul className="mt-4 flex flex-wrap gap-2">
            {guide.chips.map((chip) => (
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

      <section aria-labelledby="guide-intro-heading" className="scroll-mt-24">
        <Container className="py-12 sm:py-16">
          <p className="premium-eyebrow">WHAT TO WEIGH UP</p>
          <h2 id="guide-intro-heading" className="premium-heading mt-4">
            Effort, skill, and the Australian admin.
          </h2>
          <div className="mt-5 max-w-2xl space-y-4 leading-relaxed text-muted">
            {guide.intro.map((paragraph) => (
              <RichParagraph key={plainParagraph(paragraph)} parts={paragraph} />
            ))}
          </div>
        </Container>
      </section>

      <section
        aria-labelledby="ideas-heading"
        className="scroll-mt-24 border-y border-line bg-cream"
      >
        <Container className="py-12 sm:py-16">
          <p className="premium-eyebrow">PRACTICAL IDEAS</p>
          <h2 id="ideas-heading" className="premium-heading mt-4">
            Ideas, with the catch written down.
          </h2>
          <ul className="mt-8 grid gap-4">
            {guide.ideas.map((idea) => (
              <li key={idea.name} className="premium-panel">
                <h3 className="text-xl tracking-tight">{idea.name}</h3>
                <dl className="mt-4 space-y-3 text-sm leading-relaxed">
                  <div>
                    <dt className="text-xs font-medium uppercase tracking-[0.16em] text-mint-glow">
                      Effort
                    </dt>
                    <dd className="mt-1 text-muted">{idea.effort}</dd>
                  </div>
                  <div>
                    <dt className="text-xs font-medium uppercase tracking-[0.16em] text-mint-glow">
                      Skills
                    </dt>
                    <dd className="mt-1 text-muted">{idea.skills}</dd>
                  </div>
                  <div>
                    <dt className="text-xs font-medium uppercase tracking-[0.16em] text-mint-glow">
                      Keep in mind
                    </dt>
                    <dd className="mt-1 text-muted">
                      <RichParagraph parts={idea.note} />
                    </dd>
                  </div>
                </dl>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      {guide.sections.map((section) => (
        <section
          key={section.id}
          aria-labelledby={`${section.id}-heading`}
          className="scroll-mt-24"
        >
          <Container className="py-12 sm:py-16">
            <h2 id={`${section.id}-heading`} className="premium-heading">
              {section.heading}
            </h2>
            <div className="mt-5 max-w-2xl space-y-4 leading-relaxed text-muted">
              {section.paragraphs.map((paragraph) => (
                <RichParagraph key={plainParagraph(paragraph)} parts={paragraph} />
              ))}
            </div>
          </Container>
        </section>
      ))}

      <section aria-labelledby="how-heading" className="scroll-mt-24 border-t border-line">
        <Container className="py-12 sm:py-16">
          <p className="premium-eyebrow">THE A$47 MONEY MAP</p>
          <h2 id="how-heading" className="premium-heading mt-4">
            How yours is made.
          </h2>
          <p className="mt-4 max-w-2xl leading-relaxed text-muted">
            A$47 is a one-time payment for the automated Money Map. There is no
            subscription. Your result depends on your answers, not on this list.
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
      <RelatedGuides excludeSlug={guide.slug} />
      <WhoItsFor showAll />
    </div>
  );
}
