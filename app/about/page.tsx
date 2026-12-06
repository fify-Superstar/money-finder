import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Container } from "@/components/layout/Container";
import { PageHeader } from "@/components/ui/PageHeader";
import { business, filled } from "@/lib/site/business";
import { SITE_ORIGIN } from "@/lib/site/publicSite";

export const metadata: Metadata = {
  title: "About — Money Finder",
  description: "Who publishes Money Finder.",
  alternates: filled(business.about)
    ? { canonical: `${SITE_ORIGIN}/about` }
    : undefined,
  robots: filled(business.about)
    ? { index: true, follow: true }
    : { index: false, follow: false },
};

function linkEmail(paragraph: string) {
  const email = business.contactEmail.trim();
  if (!email || !paragraph.includes(email)) return paragraph;
  const [before, after] = paragraph.split(email);
  return (
    <>
      {before}
      <a className="underline hover:text-ink" href={`mailto:${email}`}>
        {email}
      </a>
      {after}
    </>
  );
}

export default function AboutPage() {
  if (!filled(business.about)) {
    notFound();
  }

  return (
    <Container className="py-12 sm:py-16">
      <PageHeader
        eyebrow="Money Finder"
        title={filled(business.legalName) ? business.legalName.trim() : "About"}
        description="Published by the operator of this site."
      />
      <div className="max-w-2xl space-y-4 leading-relaxed text-muted">
        {business.about
          .trim()
          .split(/\n{2,}/)
          .map((paragraph) => (
            <p key={paragraph}>{linkEmail(paragraph)}</p>
          ))}
        {filled(business.abn) && !business.about.includes(business.abn.trim()) ? (
          <p>ABN {business.abn.trim()}</p>
        ) : null}
        {filled(business.contactEmail) &&
        !business.about.includes(business.contactEmail.trim()) ? (
          <p>
            <a
              className="underline hover:text-ink"
              href={`mailto:${business.contactEmail.trim()}`}
            >
              {business.contactEmail.trim()}
            </a>
          </p>
        ) : null}
      </div>
    </Container>
  );
}
