import type { Metadata } from "next";
import { cookies } from "next/headers";
import { HowItWorksPage } from "@/components/marketing/HowItWorksPage";
import {
  HOW_IT_WORKS_URL,
  howItWorksMetaDescription,
  howItWorksMetaTitle,
} from "@/lib/marketing/howItWorks";
import { isPaymentLinked } from "@/lib/payment/handoff";
import {
  premiumHrefForVisit,
  standardHrefForVisit,
} from "@/lib/referrals/checkoutLink";
import { REFERRAL_COOKIE_NAME } from "@/lib/referrals/code";

export const metadata: Metadata = {
  title: howItWorksMetaTitle,
  description: howItWorksMetaDescription,
  alternates: { canonical: HOW_IT_WORKS_URL },
  openGraph: {
    title: howItWorksMetaTitle,
    description: howItWorksMetaDescription,
    url: HOW_IT_WORKS_URL,
    locale: "en_AU",
    type: "website",
    siteName: "Money Finder",
    images: ["/opengraph-image"],
  },
  twitter: {
    card: "summary_large_image",
    title: howItWorksMetaTitle,
    description: howItWorksMetaDescription,
    images: ["/opengraph-image"],
  },
  robots: { index: true, follow: true },
};

export default async function HowItWorks({
  searchParams,
}: {
  searchParams: Promise<{ ref?: string | string[] }>;
}) {
  const paymentLinked = isPaymentLinked();
  const [params, cookieStore] = await Promise.all([searchParams, cookies()]);
  const refCookie = cookieStore.get(REFERRAL_COOKIE_NAME)?.value;

  return (
    <HowItWorksPage
      standardHref={standardHrefForVisit(params.ref, refCookie)}
      premiumHref={premiumHrefForVisit(params.ref, refCookie)}
      paymentLinked={paymentLinked}
    />
  );
}
