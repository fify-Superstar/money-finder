import Link from "next/link";
import { PaymentClickTracker } from "@/components/marketing/PaymentClickTracker";
import { WhoItsFor } from "@/components/marketing/WhoItsFor";
import { exampleMap, exampleMatches } from "@/lib/marketing/exampleMap";
import { MoneyBackPromise } from "@/components/marketing/MoneyBackPromise";
import { business, filled, publishedTestimonials } from "@/lib/site/business";
import { Container } from "@/components/layout/Container";
import { MobilePurchaseBar } from "@/components/marketing/MobilePurchaseBar";
import { PricingTiers } from "@/components/marketing/PricingTiers";
import { ReferralCapture } from "@/components/share/ReferralCapture";
import { ShareMoneyMapCta } from "@/components/share/ShareMoneyMapCta";
import { Button } from "@/components/ui/Button";

const faqs = [
  {
    question: "Why pay when I can find income ideas for free?",
    answer:
      "The free preview asks four questions and shows one matching idea. Leaving an email saves those answers and shows the preview Top 3 on the page; it does not email you a Money Map. A$47 is the 12-question assessment: your Top 3, scores, explanations and practical first actions, so you have a focused starting point rather than another long list of ideas.",
  },
  {
    question: "What happens after I pay?",
    answer:
      "Stripe confirms your payment, then you complete the 12-question assessment. The automated Money Map shows your ranked matches, scores, explanations and first actions. Premium adds a 30-day plan for each match, a starter kit, an Australian setup checklist, and four weekly check-in prompts in the Money Map and PDF. They are not emailed. All of it is generated from the same answers. Keep your checkout confirmation link so you can return on the same browser.",
  },
  {
    question: "What is Money Finder?",
    answer:
      "Money Finder is a personalised digital Money Map. You answer a short assessment, and the system ranks income opportunities based on your skills, time, budget, working style, and goals.",
  },
  {
    question: "How long does the assessment take?",
    answer:
      "Most people finish in about five to ten minutes. There are twelve focused questions. Some items, including desired additional income, are optional.",
  },
  {
    question: "What do I receive?",
    answer:
      "A personalised Money Map with your strongest matches, scores, explanations, first actions, and milestones. It is generated from your answers and saved in this browser for that paid checkout. Closing the tab does not delete it. It is not emailed, and another device will not have it.",
  },
  {
    question: "Is this financial advice?",
    answer:
      "No. Money Finder is not financial advice, investment advice, tax advice, or employment placement. It is a matching tool that ranks opportunities from your answers.",
  },
  {
    question: "Does Money Finder guarantee income?",
    answer:
      "No. Results are ranked fits based on your answers, not a promise of income. What you earn depends on your circumstances, effort, skills, and market demand.",
  },
  {
    question: "Can I retake the assessment?",
    answer:
      "Yes. After you have a Money Map, you can retake the assessment. A retake starts a fresh questionnaire rather than showing a completed screen.",
  },
  {
    question: "Which Money Map should I choose?",
    answer:
      "A$47 is the automated Top 3 from the matching engine. A$97 adds a 30-day plan for each of those matches, a starter kit, an Australian setup checklist, and four weekly check-in prompts in the Money Map and PDF. They are not emailed. Neither guarantees income.",
  },
];

type HomePageProps = {
  standardHref: string;
  premiumHref: string;
  paymentLinked: boolean;
};

export function HomePage({
  standardHref,
  premiumHref,
  paymentLinked,
}: HomePageProps) {
  const extraFaqs = [
    filled(business.refundPolicy)
      ? {
          question: "What is your refund policy?",
          answer: business.refundPolicy.trim(),
        }
      : null,
  ].filter((item): item is { question: string; answer: string } => item !== null);
  const testimonials = publishedTestimonials();
  const visibleFaqs = [...faqs, ...extraFaqs];
  return (
    <div className="premium-home">
      <ReferralCapture />
      <section className="premium-hero">
        <Container className="relative pt-6 pb-16 sm:py-20 lg:py-24">
          <div className="grid items-center gap-12 lg:grid-cols-[1.05fr_1fr] lg:gap-16">
            <div>
              <p className="premium-eyebrow">
                <span className="inline-block h-2 w-2 rounded-full bg-mint" />{" "}
                YOUR POTENTIAL. A CLEARER DIRECTION.
              </p>
              <h1 className="mt-4 text-[clamp(1.875rem,8.5vw,3rem)] font-medium leading-[1.06] tracking-[-0.045em] sm:mt-6 sm:text-6xl lg:text-7xl">
                Find your top 3 income ideas,{" "}
                <span className="font-display italic text-mint-glow">
                  matched to you.
                </span>
              </h1>
              <p className="mt-4 max-w-xl text-lg leading-relaxed text-muted sm:mt-6">
                Pay A$47 once, then answer 12 questions. Your personalised
                Money Map shows your top three matches, why they fit, and how
                to get started.
              </p>
              <div className="mt-5 flex flex-wrap gap-3 sm:mt-8">
                <Button href="#pricing" size="lg">
                  Get my Money Map
                </Button>
                <Button href="#example" variant="secondary" size="lg">
                  Explore an example
                </Button>
              </div>
              <p className="mt-4 hidden text-sm leading-relaxed sm:block">
                <Link
                  href="/preview"
                  className="inline-flex min-h-11 items-center text-sm text-mint-glow underline decoration-mint/50 underline-offset-4"
                >
                  Try a free preview first
                </Link>
              </p>
              <div className="mt-7 flex flex-wrap gap-x-5 gap-y-2 text-xs text-muted">
                <span>Secure Stripe checkout</span>
                <span>One-time payment</span>
                <span>No subscription</span>
              </div>
              <p className="mt-5 text-sm leading-relaxed text-muted">
                After checkout: answer 12 questions, discover your Top 3, and
                explore your first actions.
              </p>
              <p className="mt-3 text-xs text-muted">
                Ranked fits, not a promise of income.
              </p>
            </div>
            <div className="premium-dashboard">
              <div className="flex items-center justify-between border-b border-line pb-5">
                <div>
                  <p className="premium-eyebrow">FICTIONAL EXAMPLE MONEY MAP</p>
                  <p className="mt-2 text-xl">Alex’s sample matches.</p>
                </div>
                <span aria-hidden="true" className="text-3xl text-mint">
                  ↗
                </span>
              </div>
              <div className="my-5 flex flex-wrap gap-2">
                {["Writing skills", "Under 5 hrs / week", "A$100–$500 budget"].map(
                  (x) => (
                    <span
                      key={x}
                      className="rounded-full border border-line px-3 py-1.5 text-[11px] text-muted"
                    >
                      {x}
                    </span>
                  ),
                )}
              </div>
              <ol className="space-y-3">
                {exampleMatches.map((match) => (
                  <li
                    key={match.rank}
                    className={
                      match.rank === 1
                        ? "premium-match premium-match-first"
                        : "premium-match"
                    }
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-xs text-muted">0{match.rank}</span>
                      <div className="min-w-0 flex-1">
                        <p className="text-[10px] uppercase tracking-widest text-mint-glow">
                          {match.rank === 1
                            ? "Strongest fit"
                            : "Also worth exploring"}
                        </p>
                        <p className="mt-1 text-base font-medium">
                          {match.opportunity.name}
                        </p>
                      </div>
                      <p className="text-2xl tracking-tight">
                        {match.score}
                        <span className="text-xs text-muted"> /100</span>
                      </p>
                    </div>
                    <div className="mt-4 h-1 overflow-hidden rounded-full bg-white/10">
                      <div
                        className="h-full rounded-full bg-mint"
                        style={{ width: `${match.score}%` }}
                      />
                    </div>
                  </li>
                ))}
              </ol>
              <div className="mt-5 grid grid-cols-3 gap-3 border-t border-line pt-5 text-center text-xs text-muted">
                <span>Fit scores</span>
                <span>Clear reasons</span>
                <span>First actions</span>
              </div>
              <p className="mt-4 text-[10px] leading-relaxed text-muted">
                Illustrative example · Alex, a fictional profile. Your results
                depend on your answers. Scores measure fit, not earnings
                potential.
              </p>
            </div>
          </div>
        </Container>
      </section>
      <div className="border-y border-line bg-cream">
        <Container className="grid gap-6 py-7 sm:grid-cols-3">
          {[
            [
              "01",
              "Your circumstances first",
              "Time, budget, skills and goals.",
            ],
            [
              "02",
              "Your strongest three fits",
              "Ranked with clear explanations.",
            ],
            ["03", "Your next practical steps", "Move from ideas to action."],
          ].map(([n, title, body]) => (
            <div key={n} className="flex items-start gap-4">
              <span className="font-display text-2xl text-mint-glow">{n}</span>
              <div>
                <p className="text-sm font-medium">{title}</p>
                <p className="mt-1 text-xs text-muted">{body}</p>
              </div>
            </div>
          ))}
        </Container>
      </div>
      <section id="how-it-works" className="scroll-mt-24">
        <Container className="py-16 sm:py-20">
          <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
            <div>
              <p className="premium-eyebrow">LESS GUESSWORK. MORE DIRECTION.</p>
              <h2 className="premium-heading mt-4">
                A clearer way to find
                <br />
                where you could start.
              </h2>
            </div>
            <p className="max-w-sm text-sm leading-relaxed text-muted">
              You bring the real-life details. Money Finder connects them to
              opportunities that suit your situation.
            </p>
          </div>
          <div className="mt-9 grid gap-4 md:grid-cols-3">
            {[
              [
                "01",
                "Tell us about you",
                "Answer 12 focused questions about your skills, available time, budget, goals and working preferences.",
              ],
              [
                "02",
                "Discover your Top 3",
                "Our matching engine compares your answers with income opportunities and ranks their fit.",
              ],
              [
                "03",
                "Make your first move",
                "Understand why each option fits, then use practical first actions and milestones to explore it.",
              ],
            ].map(([n, title, body]) => (
              <article key={n} className="premium-panel">
                <p className="text-sm text-mint-glow">
                  {n}{" "}
                  <span aria-hidden="true" className="float-right">
                    ↗
                  </span>
                </p>
                <h3 className="mt-8 text-2xl tracking-tight">{title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-muted">
                  {body}
                </p>
              </article>
            ))}
          </div>
        </Container>
      </section>
      <WhoItsFor />
      <section
        id="example"
        className="scroll-mt-24 border-y border-line bg-cream"
      >
        <Container className="grid items-start gap-10 py-16 sm:py-20 lg:grid-cols-[0.85fr_1.15fr]">
          <div>
            <p className="premium-eyebrow">
              LOOK INSIDE FICTIONAL EXAMPLE MONEY MAP
            </p>
            <h2 className="premium-heading mt-4">
              More than an idea.
              <br />
              <span className="font-display italic text-mint-glow">
                A place to begin.
              </span>
            </h2>
            <p className="mt-5 text-muted leading-relaxed">
              See how one fictional profile becomes a ranked plan. Alex has
              writing skills, under five hours a week, a budget of A$100–$500,
              and is happy mixing time with people and time alone. Those are
              answers the quiz actually offers.
            </p>
            <div className="mt-7 flex flex-wrap gap-2">
              {[
                "Ranked opportunities",
                "Fit explanations",
                "Practical actions",
                "Planning milestones",
              ].map((x) => (
                <span
                  key={x}
                  className="rounded-full border border-line px-3 py-2 text-xs text-muted"
                >
                  {x}
                </span>
              ))}
            </div>
          </div>
          <div className="space-y-4">
            {exampleMap.matches.map((match) => (
              <article key={match.rank} className="premium-panel">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="premium-eyebrow">RANK 0{match.rank}</p>
                    <h3 className="mt-2 text-xl">{match.name}</h3>
                  </div>
                  <p className="shrink-0 text-2xl text-mint-glow">
                    {match.score}
                    <span className="text-xs text-muted"> /100</span>
                  </p>
                </div>
                <p className="mt-4 text-sm leading-relaxed text-muted">
                  {match.explanation}
                </p>
                <p className="mt-3 text-sm leading-relaxed text-muted">
                  {match.rateNote}
                </p>
                {match.rank === 1 && (
                  <div className="mt-5 border-t border-line pt-4">
                    <p className="text-xs uppercase tracking-widest text-mint-glow">
                      Alex’s example first week
                    </p>
                    <ul className="mt-3 space-y-2 text-sm text-muted">
                      {match.actions.map((action) => (
                        <li key={action.label} className="flex gap-3">
                          <span aria-hidden="true" className="text-mint">
                            ↗
                          </span>
                          {action.label}
                        </li>
                      ))}
                    </ul>
                    {match.avoidNotes[0] ? (
                      <p className="mt-3 text-sm leading-relaxed text-muted">
                        {match.avoidNotes[0]}
                      </p>
                    ) : null}
                  </div>
                )}
              </article>
            ))}
            <p className="text-xs text-muted">
              Fictional example using our matching engine. Results are ranked
              fits, not guaranteed income.
            </p>
          </div>
        </Container>
      </section>
      <section id="pricing" data-hide-purchase-bar className="scroll-mt-24">
        <Container className="py-16 sm:py-20">
          <div className="mb-9 text-center">
            <p className="premium-eyebrow">CHOOSE YOUR NEXT STEP</p>
            <h2 className="premium-heading mt-4">Clarity, at your pace.</h2>
            <p className="mx-auto mt-4 max-w-xl text-muted">
              Start with the automated Top 3, or add 30-day plans, a starter
              kit, and an Australian setup checklist.
            </p>
            <p className="mx-auto mt-4 max-w-xl text-sm">
              <Link
                href="/preview"
                className="inline-flex min-h-11 items-center text-sm text-mint-glow underline decoration-mint/50 underline-offset-4"
              >
                Try a free preview first
              </Link>
            </p>
          </div>
          <PricingTiers
            trackingLocation="pricing"
            standardHref={standardHref}
            premiumHref={premiumHref}
            paymentLinked={paymentLinked}
          />
        </Container>
      </section>
      {testimonials.length > 0 ? (
        <section aria-labelledby="customer-words">
          <Container className="py-16 sm:py-20">
            <h2 id="customer-words" className="premium-heading">
              From buyers
            </h2>
            <div className="mt-8 grid gap-4 md:grid-cols-2">
              {testimonials.map((item) => (
                <blockquote key={`${item.name}-${item.quote}`} className="premium-panel">
                  <p className="leading-relaxed">{item.quote}</p>
                  <footer className="mt-4 text-sm text-muted">{item.name}</footer>
                </blockquote>
              ))}
            </div>
          </Container>
        </section>
      ) : null}
      <section id="faq" className="border-y border-line bg-cream">
        <Container className="grid gap-10 py-16 sm:py-20 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <p className="premium-eyebrow">A LITTLE MORE CLARITY</p>
            <h2 className="premium-heading mt-4">
              Good questions.
              <br />
              Straight answers.
            </h2>
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-muted">
              Money Finder is a starting point for exploring income
              opportunities. Your results depend on your answers; earnings
              depend on effort, circumstances and market demand.
            </p>
          </div>
          <div className="divide-y divide-line border-y border-line">
            {visibleFaqs.map((item) => (
              <details
                key={item.question}
                id={
                  item.question === "What is your refund policy?"
                    ? "refund"
                    : undefined
                }
                className="group"
              >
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
      <Container className="py-16 sm:py-20">
        <div data-hide-purchase-bar className="premium-closing p-8 text-center sm:p-14">
          <p className="premium-eyebrow">
            YOUR NEXT CHAPTER STARTS WITH A DIRECTION
          </p>
          <h2 className="premium-heading mx-auto mt-5 max-w-2xl">
            You have possibilities.
            <br />
            <span className="font-display italic text-mint-glow">
              Find the ones that fit.
            </span>
          </h2>
          <p className="mx-auto mt-5 max-w-lg text-muted">
            Twelve questions. Your personalised Top 3. Practical first moves.
          </p>
          <div className="mt-7">
            <PaymentClickTracker tier="standard" location="homepage_closing">
              <Button href={standardHref} size="lg">
                Get my Money Map — A$47 ↗
              </Button>
            </PaymentClickTracker>
            <MoneyBackPromise className="mt-4 text-sm text-muted" />
          </div>
          <p className="mt-5 text-xs text-muted">
            One-time payment · Ranked fits, not a promise of income.
          </p>
        </div>
        <div className="mt-10">
          <ShareMoneyMapCta />
        </div>
      </Container>
      <MobilePurchaseBar>
        <div className="min-w-0">
          <p className="text-sm font-medium leading-tight">Your personalised Top 3</p>
          <p className="text-xs leading-tight text-muted">A$47 once · no subscription</p>
          <div className="flex flex-wrap items-baseline gap-x-1.5 text-xs leading-tight">
            <Link
              href="/preview"
              className="text-mint-glow underline decoration-mint/50 underline-offset-2"
            >
              Try a free preview first
            </Link>
            <MoneyBackPromise className="text-xs leading-tight" />
          </div>
        </div>
        <PaymentClickTracker tier="standard" location="mobile_purchase_bar">
          <Button href={standardHref} size="sm">
            Get my map ↗
          </Button>
        </PaymentClickTracker>
      </MobilePurchaseBar>
    </div>
  );
}
