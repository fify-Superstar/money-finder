import type { Metadata } from "next";
import { cookies } from "next/headers";
import { Container } from "@/components/layout/Container";
import { PageHeader } from "@/components/ui/PageHeader";
import { PricingTiers } from "@/components/marketing/PricingTiers";
import { isPaymentLinked } from "@/lib/payment/handoff";
import { REFERRAL_COOKIE_NAME } from "@/lib/referrals/code";
import {
  premiumHrefForVisit,
  standardHrefForVisit,
} from "@/lib/referrals/checkoutLink";

export const metadata: Metadata = {
  title: "Unlock your assessment — Money Finder",
  robots: { index: false, follow: true },
};
export default async function UnlockPage({
  searchParams,
}: {
  searchParams: Promise<{ ref?: string | string[] }>;
}) {
  const [params, cookieStore] = await Promise.all([searchParams, cookies()]);
  const standardHref = standardHrefForVisit(
    params.ref,
    cookieStore.get(REFERRAL_COOKIE_NAME)?.value,
  );
  const premiumHref = premiumHrefForVisit(
    params.ref,
    cookieStore.get(REFERRAL_COOKIE_NAME)?.value,
  );

  return (
    <Container className="py-12 sm:py-16">
      <PageHeader
        eyebrow="PAID ASSESSMENT · SECURE ACCESS"
        title="Your personal Money Map starts here."
        description="Choose your Money Map below. After verified payment, you can complete your assessment and see your personal matches and scores."
      />
      <div className="mb-8 rounded-2xl border border-line bg-cream p-5 text-sm leading-relaxed text-muted">
        Already paid? Open the confirmation link from your Stripe checkout in
        the same browser. Personal results are available only with verified paid
        access. The homepage preview is a fictional example.
      </div>
      <PricingTiers
        id="pricing"
        standardHref={standardHref}
        premiumHref={premiumHref}
        paymentLinked={isPaymentLinked()}
      />
    </Container>
  );
}
