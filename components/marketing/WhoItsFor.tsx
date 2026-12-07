import Link from "next/link";
import { Container } from "@/components/layout/Container";
import {
  sideIncomePersonas,
  type SideIncomeSlug,
} from "@/lib/marketing/sideIncomePersonas";

export function WhoItsFor({
  excludeSlug,
  showAll = false,
}: {
  excludeSlug?: SideIncomeSlug;
  /** Guide pages link every fictional example. Homepage copy stays unchanged. */
  showAll?: boolean;
}) {
  const personas = sideIncomePersonas.filter(
    (persona) => showAll || persona.slug !== excludeSlug,
  );
  const onHome = !showAll && excludeSlug === undefined;
  const headingId = onHome
    ? "who-its-for-heading"
    : showAll
      ? "fictional-examples-heading"
      : "other-situations-heading";

  return (
    <section
      id={onHome ? "who-its-for" : undefined}
      className="scroll-mt-24"
      aria-labelledby={headingId}
    >
      <Container className={onHome ? "py-16 sm:py-20" : "py-12 sm:py-16"}>
        <p className="premium-eyebrow">
          {onHome ? "WHO IT'S FOR" : showAll ? "FICTIONAL EXAMPLES" : "OTHER SITUATIONS"}
        </p>
        <h2 id={headingId} className="premium-heading mt-4">
          {onHome
            ? "Four kinds of week."
            : showAll
              ? "See a fictional example."
              : "See another fictional example."}
        </h2>
        {onHome || showAll ? (
          <p className="mt-4 max-w-xl leading-relaxed text-muted">
            Students, parents, office workers and tradies. Each page shows a
            fictional person, and the Money Map the matcher builds from their
            answers. Your map uses your answers.
          </p>
        ) : null}
        <ul className="mt-8 grid gap-4 sm:grid-cols-2">
          {personas.map((persona) => (
            <li key={persona.slug}>
              <Link
                href={persona.path}
                className="premium-panel flex h-full min-h-11 flex-col"
              >
                <h3 className="text-xl tracking-tight">{persona.audienceLabel}</h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-muted">
                  {persona.cardBlurb}
                </p>
                <p className="mt-4 text-sm font-medium text-mint-glow">
                  See the fictional example
                </p>
              </Link>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
