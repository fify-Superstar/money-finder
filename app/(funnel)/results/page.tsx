import { PaidAccessBoundary } from "@/components/payment/PaidAccessBoundary";
import { requirePaidProductTier } from "@/lib/payment/requirePaidAccess";
import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { Container } from "@/components/layout/Container";
import { ResultsWorkspace } from "@/components/results/ResultsWorkspace";
import { readPaidSessionId } from "@/lib/payment/readPaidSessionId";

export const metadata: Metadata = {
  title: "Your Money Map — Money Finder",
  description:
    "Your personalised Top 3 Money Map will appear here after the assessment is complete.",
  robots: { index: false, follow: false },
};

export default async function ResultsPage() {
  const productTier = await requirePaidProductTier();
  const sessionId = await readPaidSessionId();
  const premium = productTier === "premium";
  return (
    <Container className="space-y-8 py-12 sm:py-16">
      <PageHeader
        eyebrow={premium ? "Premium Money Map" : "Personalised Money Map"}
        title="Your Money Map"
        description={
          premium
            ? "Your Top 3, plus a 30-day plan, starter kit, Australian setup checklist, and four weekly check-in prompts in this Money Map and PDF."
            : "Your Top 3, why each one fits, and the first moves to make."
        }
      />
      <PaidAccessBoundary>
        <ResultsWorkspace sessionId={sessionId} productTier={productTier} />
      </PaidAccessBoundary>
    </Container>
  );
}
