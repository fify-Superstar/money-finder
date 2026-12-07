import type { Metadata } from "next";
import { Container } from "@/components/layout/Container";
import { PageHeader } from "@/components/ui/PageHeader";
import { business } from "@/lib/site/business";
import { SITE_ORIGIN } from "@/lib/site/publicSite";

export const metadata: Metadata = {
  title: "Privacy — Money Finder",
  description:
    "How Money Finder collects and uses assessment answers. This page is general information, not legal advice.",
  alternates: { canonical: `${SITE_ORIGIN}/privacy` },
};

export default function PrivacyPage() {
  return (
    <Container className="py-12 sm:py-16">
      <PageHeader
        eyebrow="Money Finder"
        title="Privacy policy"
        description="This is a general description of how the current product uses information. It has not been reviewed by a lawyer and is not legal advice."
      />
      <div className="legal-copy space-y-6 leading-relaxed text-muted">
        <p>
          Money Finder is a personalised Money Map. The assessment asks for a
          first name, email address, and answers about your financial goal,
          available time, skills, starting budget, working style, technology
          comfort, existing assets or experience, risk tolerance, things you
          would rather avoid, and optional desired additional income.
        </p>
        <p>
          Completed answers are saved in this browser’s local storage, tied to
          the paid checkout, so you can open the Money Map again after closing
          the tab. An in-progress questionnaire in the same tab also uses
          session storage. Answers are used to rank opportunities. They are not
          sold, and this site does not email your Money Map. Clearing site data,
          or using another browser or device, removes the saved map.
        </p>
        <p>
          The free preview asks for a financial goal, available time, a skill
          area and a starting budget. Until you submit an email, those answers
          stay on the page. If you leave an email, the server checks the
          address and sends the email, the time, those four answers, the
          preview match, the source “free_preview”, and marketingConsent to
          the same logging destination used for paid checkouts, as a separate
          record from purchases. marketingConsent is true only if you tick
          the optional box for occasional tips and offers. That box starts
          unticked. The preview Top 3 is shown on the page. This form does
          not email your results. Ticking the box records the preference; it
          does not send a message from this page. If logging is unavailable,
          the page still shows the matches.
        </p>
        <p>
          If checkout is connected, Stripe processes payment on Stripe’s
          systems. Money Finder then checks with Stripe whether a checkout
          session was paid before opening the assessment. Payment details are
          handled by Stripe, not stored in this app as card numbers.
        </p>
        <p>
          When paid access is enabled, a signed cookie may be stored in your
          browser so this device can return to the assessment. That cookie is
          not used as a public profile and is not a substitute for Stripe’s own
          payment record.
        </p>
        <p>
          Privacy questions:{" "}
          <a
            className="underline hover:text-ink"
            href={`mailto:${business.contactEmail.trim()}`}
          >
            {business.contactEmail.trim()}
          </a>
          . Do not send payment card numbers by email.
        </p>
      </div>
    </Container>
  );
}
