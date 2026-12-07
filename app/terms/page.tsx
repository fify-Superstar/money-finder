import type { Metadata } from "next";
import { Container } from "@/components/layout/Container";
import { PageHeader } from "@/components/ui/PageHeader";
import { business, filled, operatorStatement } from "@/lib/site/business";
import { SITE_ORIGIN } from "@/lib/site/publicSite";

export const metadata: Metadata = {
  title: "Terms — Money Finder",
  description:
    "General terms for using Money Finder. This page is not legal advice and has not been reviewed by a lawyer.",
  alternates: { canonical: `${SITE_ORIGIN}/terms` },
};

export default function TermsPage() {
  return (
    <Container className="py-12 sm:py-16">
      <PageHeader
        eyebrow="Money Finder"
        title="Terms of use"
        description="These notes describe how the current Money Finder site is meant to be used. They are not a lawyer-reviewed contract and are not legal advice."
      />
      <div className="legal-copy space-y-6 leading-relaxed text-muted">
        {operatorStatement() ? <p>{operatorStatement()}</p> : null}
        <p>
          Money Finder provides a personalised Money Map: ranked income
          opportunity matches based on your assessment answers, with scores,
          explanations, first actions, and milestones. It is a matching tool.
        </p>
        <p>
          Money Finder is not financial advice, investment advice, tax advice,
          credit advice, or employment placement. It does not guarantee income,
          clients, work, or financial outcomes. Results depend on your
          circumstances, effort, skills, and market demand.
        </p>
        <p>
          You are responsible for the accuracy of your answers. A retake starts
          a new assessment on this device. A finished Money Map is saved in
          this browser for that paid checkout. It is not emailed. It is not
          available on another device, and clearing this browser’s site data
          deletes it.
        </p>
        <p>
          Access to the 12-question assessment and its scores, explanations,
          first actions and milestones requires a completed, paid Stripe
          checkout that this site verifies on the server. Unpaid visits are
          not entitled to that paid Money Map. A free preview can show one
          matching idea and, after you leave an email, the preview Top 3 from
          four questions on the page. That preview is not the paid assessment.
          The public homepage shows a clearly labelled fictional example, not
          personal results.
        </p>
        {filled(business.refundPolicy) ? (
          <section id="refunds">
            <h2 className="font-medium text-ink">Refunds</h2>
            <p className="mt-2">{business.refundPolicy.trim()}</p>
          </section>
        ) : null}
        <p>
          The site may change as the product develops. If these terms conflict
          with a later written agreement, that later agreement applies.
        </p>
      </div>
    </Container>
  );
}
