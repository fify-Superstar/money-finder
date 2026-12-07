import { HomePage } from "@/components/marketing/HomePage";
import {
  getCustomerStartHref,
  getOfferedPremiumStartHref,
  isPaymentLinked,
} from "@/lib/payment/handoff";
import type { Metadata } from "next";
import { SITE_ORIGIN } from "@/lib/site/publicSite";

export const metadata: Metadata = {
  alternates: { canonical: `${SITE_ORIGIN}/` },
};

export default function Home() {
  const paymentLinked = isPaymentLinked();
  const standardHref = getCustomerStartHref();
  const premiumHref = getOfferedPremiumStartHref();

  return (
    <HomePage
      standardHref={standardHref}
      premiumHref={premiumHref}
      paymentLinked={paymentLinked}
    />
  );
}
