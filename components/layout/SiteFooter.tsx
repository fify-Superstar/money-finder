import Link from "next/link";
import { Container } from "@/components/layout/Container";
import { sideIncomeGuides } from "@/lib/marketing/sideIncomeGuides";
import { sideIncomePersonas } from "@/lib/marketing/sideIncomePersonas";
import { business, filled, operatorLine } from "@/lib/site/business";

const footerLinks = [
  { href: "/", label: "Home" },
  { href: "/how-it-works", label: "How it works" },
  { href: "/#pricing", label: "Assessment" },
  { href: "/partners", label: "Partners" },
  { href: "/privacy", label: "Privacy policy" },
  { href: "/terms", label: "Terms of use" },
] as const;

export function SiteFooter({
  paymentLinked = false,
}: {
  paymentLinked?: boolean;
}) {
  return (
    <footer className="border-t border-line/80">
      <Container className="flex flex-col gap-5 py-8 text-sm text-muted">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="font-medium text-ink">
              {paymentLinked
                ? "Money Finder"
                : "Money Finder · Pre-launch demo"}
            </p>
            <p className="mt-2 max-w-md leading-relaxed">
              These are ranked fits based on your answers, not a promise of
              income.
            </p>
            {operatorLine() ? (
              <p className="mt-2">{operatorLine()}</p>
            ) : null}
            {filled(business.contactEmail) ? (
              <p className="mt-1">
                <a
                  className="underline hover:text-ink"
                  href={`mailto:${business.contactEmail.trim()}`}
                >
                  {business.contactEmail.trim()}
                </a>
              </p>
            ) : null}
          </div>
          <nav aria-label="Who it's for">
            <p className="text-xs font-medium uppercase tracking-[0.16em]">
              Who it&apos;s for
            </p>
            <ul className="mt-1 flex flex-col">
              {sideIncomePersonas.map((persona) => (
                <li key={persona.slug}>
                  <Link
                    href={persona.path}
                    className="inline-flex min-h-11 items-center hover:text-ink"
                  >
                    {persona.audienceLabel}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <nav aria-label="Side income guides">
            <p className="text-xs font-medium uppercase tracking-[0.16em]">
              Side income
            </p>
            <ul className="mt-1 flex flex-col">
              {sideIncomeGuides.map((guide) => (
                <li key={guide.slug}>
                  <Link
                    href={guide.path}
                    className="inline-flex min-h-11 items-center hover:text-ink"
                  >
                    {guide.navLabel}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <nav aria-label="Footer">
            <ul className="flex flex-wrap gap-x-5 gap-y-2">
              {filled(business.about) ? (
                <li>
                  <Link
                    href="/about"
                    className="inline-flex min-h-11 items-center hover:text-ink"
                  >
                    About
                  </Link>
                </li>
              ) : null}
              {footerLinks.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="inline-flex min-h-11 items-center hover:text-ink"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </Container>
    </footer>
  );
}
