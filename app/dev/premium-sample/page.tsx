import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Container } from "@/components/layout/Container";
import { MoneyMapView } from "@/components/results/MoneyMapView";
import { PageHeader } from "@/components/ui/PageHeader";
import { sideIncomePersonas } from "@/lib/marketing/sideIncomePersonas";
import { buildMoneyMapInsight, matchAssessment } from "@/lib/matching/match";
import { moneyMapFromMatchReport } from "@/lib/results/fromMatchReport";
import { premiumFromMatchReport } from "@/lib/results/premium/build";

export const metadata: Metadata = {
  title: "Sample Premium Money Map",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

/**
 * Fictional Premium result for local preview and review.
 * Production returns 404. Preview deployments can open it. It is not linked
 * from the site and it does not grant paid access.
 */
export default function PremiumSamplePage() {
  if (
    process.env.NODE_ENV === "production" &&
    process.env.VERCEL_ENV !== "preview"
  ) {
    notFound();
  }

  const persona = sideIncomePersonas.find((item) => item.slug === "tradies");
  if (!persona) notFound();

  const report = matchAssessment(persona.answers);
  const rank1 = report.top3[0];
  const insight = rank1
    ? buildMoneyMapInsight(persona.answers.firstName, rank1)
    : "";
  const map = moneyMapFromMatchReport(report, insight);

  return (
    <Container className="space-y-8 py-12 sm:py-16">
      <PageHeader
        eyebrow="Sample · Premium Money Map"
        title="Your Money Map"
        description="A fictional example of the A$97 Premium result. Ranked fits, not a promise of income."
      />
      <MoneyMapView map={map} premium={premiumFromMatchReport(report)} />
    </Container>
  );
}
