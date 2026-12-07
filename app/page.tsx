import { HomePage } from "@/components/marketing/HomePage";
import { cookies } from "next/headers";
import { isPaymentLinked } from "@/lib/payment/handoff";
import {
  premiumHrefForVisit,
  standardHrefForVisit,
} from "@/lib/referrals/checkoutLink";
import { REFERRAL_COOKIE_NAME } from "@/lib/referrals/code";
import type { Metadata } from "next";
import { SITE_ORIGIN } from "@/lib/site/publicSite";

export const metadata: Metadata = {
  alternates: { canonical: `${SITE_ORIGIN}/` },
};

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ ref?: string | string[] }>;
}) {
  const paymentLinked = isPaymentLinked();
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
    <HomePage
      standardHref={standardHref}
      premiumHref={premiumHref}
      paymentLinked={paymentLinked}
    />
  );
}
