import { Container } from "@/components/layout/Container";
import {
  partnerApplyLabel,
  partnerApplyMailto,
  partnerBenefits,
  partnerBenefitsHeading,
  partnerFaqHeading,
  partnerFaqs,
  partnerHeadline,
  partnerInstagramCta,
  partnerInstagramLead,
  partnerInstagramUrl,
  partnerIntro,
  partnerProductHeading,
  partnerProductParagraphs,
} from "@/lib/marketing/partnerProgram";

const applyClassName =
  "inline-flex min-h-12 w-full items-center justify-center rounded-full border-2 border-mint bg-moss px-7 py-3.5 text-base font-medium text-cream shadow-[0_0_18px_rgba(61,255,166,0.28)] transition hover:border-mint-glow hover:bg-moss-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mint sm:w-auto";

function PartnerActions() {
  return (
    <div className="flex flex-col items-stretch gap-3 sm:flex-row sm:flex-wrap sm:items-center">
      <a className={applyClassName} href={partnerApplyMailto()}>
        {partnerApplyLabel}
      </a>
      <p className="text-sm leading-relaxed text-muted sm:whitespace-nowrap">
        {partnerInstagramLead}{" "}
        <a
          className="underline decoration-mint/70 underline-offset-4 hover:text-ink"
          href={partnerInstagramUrl}
        >
          {partnerInstagramCta}
        </a>
      </p>
    </div>
  );
}

export function PartnerProgramPage() {
  return (
    <div className="premium-home">
      <section className="premium-hero">
        <Container className="relative grid items-center gap-10 py-12 sm:py-20 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16 lg:py-24">
          <div>
            <p className="premium-eyebrow">
              <span className="inline-block h-2 w-2 rounded-full bg-mint" />
              CREATORS IN AUSTRALIA
            </p>
            <h1 className="mt-4 max-w-3xl text-balance text-[clamp(2.25rem,6vw,4.25rem)] font-medium leading-[1.06] tracking-[-0.045em]">
              {partnerHeadline}
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted">
              {partnerIntro}
            </p>
            <div className="mt-8">
              <PartnerActions />
            </div>
            <p className="mt-5 text-xs text-muted">
              Free to join. Nothing to buy.
            </p>
          </div>
          <section
            className="premium-dashboard"
            aria-labelledby="what-money-finder-is"
          >
            <p className="premium-eyebrow">THE MONEY MAP</p>
            <h2 id="what-money-finder-is" className="mt-3 text-3xl tracking-tight">
              {partnerProductHeading}
            </h2>
            <div className="mt-5 space-y-4 text-sm leading-relaxed text-muted sm:text-base">
              {partnerProductParagraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
          </section>
        </Container>
      </section>

      <section
        className="border-y border-line bg-cream"
        aria-labelledby="what-partners-get"
      >
        <Container className="py-16 sm:py-20">
          <p className="premium-eyebrow">FOR PARTNERS</p>
          <h2 id="what-partners-get" className="premium-heading mt-4">
            {partnerBenefitsHeading}
          </h2>
          <ul className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {partnerBenefits.map((item, index) => (
              <li key={item.title} className="premium-panel">
                <p className="text-sm text-mint-glow">
                  {String(index + 1).padStart(2, "0")}
                </p>
                <h3 className="mt-6 text-2xl tracking-tight">{item.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-muted">
                  {item.body}
                </p>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <section aria-labelledby="partner-faq">
        <Container className="grid gap-10 py-16 sm:py-20 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <p className="premium-eyebrow">A SHORT FAQ</p>
            <h2 id="partner-faq" className="premium-heading mt-4">
              {partnerFaqHeading}
            </h2>
          </div>
          <div className="divide-y divide-line border-y border-line">
            {partnerFaqs.map((item) => (
              <div key={item.question} className="py-5">
                <h3 className="text-base font-medium">{item.question}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  {item.answer}
                </p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      <Container className="pb-16 sm:pb-20">
        <div className="premium-closing px-6 py-10 text-left sm:px-14 sm:py-14 sm:text-center">
          <p className="premium-eyebrow sm:justify-center">
            FREE TO JOIN · NOTHING TO BUY
          </p>
          <h2 className="premium-heading mt-5 sm:mx-auto sm:max-w-2xl">
            {partnerHeadline}
          </h2>
          <div className="mt-7 sm:flex sm:justify-center">
            <PartnerActions />
          </div>
          <p className="mt-5 text-xs leading-relaxed text-muted">
            Posts need a clear #Ad disclosure. Ranked fits, not a promise of
            income.
          </p>
        </div>
      </Container>
    </div>
  );
}
