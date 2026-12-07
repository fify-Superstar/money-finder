import Link from "next/link";
import { Container } from "@/components/layout/Container";
import {
  relatedGuides,
  sideIncomeGuides,
  type SideIncomeGuideSlug,
} from "@/lib/marketing/sideIncomeGuides";

export function RelatedGuides({
  excludeSlug,
}: {
  excludeSlug?: SideIncomeGuideSlug;
}) {
  const guides = excludeSlug ? relatedGuides(excludeSlug) : sideIncomeGuides;
  const onPersonaPage = excludeSlug === undefined;
  const headingId = onPersonaPage
    ? "practical-guides-heading"
    : "other-guides-heading";

  return (
    <section className="scroll-mt-24" aria-labelledby={headingId}>
      <Container className="py-12 sm:py-16">
        <p className="premium-eyebrow">
          {onPersonaPage ? "PRACTICAL GUIDES" : "OTHER GUIDES"}
        </p>
        <h2 id={headingId} className="premium-heading mt-4">
          {onPersonaPage
            ? "Notes for a real Australian week."
            : "Narrow the list a different way."}
        </h2>
        <p className="mt-4 max-w-2xl leading-relaxed text-muted">
          {onPersonaPage
            ? "Ideas for Australia, Melbourne, working from home, and weekends. Effort and skills, not a pay figure, and not a promise of income."
            : "Same kind of notes, for a different constraint. Still no pay figures, and not a promise of income."}
        </p>
        <ul className="mt-8 grid gap-4 sm:grid-cols-2">
          {guides.map((guide) => (
            <li key={guide.slug}>
              <Link
                href={guide.path}
                className="premium-panel flex h-full min-h-11 flex-col"
              >
                <h3 className="text-xl tracking-tight">{guide.navLabel}</h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-muted">
                  {guide.cardBlurb}
                </p>
                <p className="mt-4 text-sm font-medium text-mint-glow">
                  Read the guide
                </p>
              </Link>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
