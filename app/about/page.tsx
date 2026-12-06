import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Container } from "@/components/layout/Container";
import { PageHeader } from "@/components/ui/PageHeader";
import { business, filled } from "@/lib/site/business";
import { SITE_ORIGIN } from "@/lib/site/publicSite";

const CLOSING = "Ready to see what fits? Get your Money Map.";

export const metadata: Metadata = {
  title: "About Money Finder",
  description:
    "What could you earn on the side if you had a clearer picture of what actually fits your life?",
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

  const paragraphs = business.about.trim().split(/\n{2,}/);
  const closing = paragraphs.find((paragraph) => paragraph === CLOSING);
  const body = paragraphs.filter((paragraph) => paragraph !== CLOSING);

  return (
    <Container className="py-12 sm:py-16">
      <PageHeader title="About Money Finder" />
      <div className="max-w-2xl space-y-4 leading-relaxed text-muted">
        {body.map((paragraph) => (
          <p key={paragraph}>{linkEmail(paragraph)}</p>
        ))}
        {closing ? (
          <p>
            Ready to see what fits?{" "}
            <a className="underline hover:text-ink" href="/#pricing">
              Get your Money Map
            </a>
            .
          </p>
        ) : null}
      </div>
    </Container>
  );
}
