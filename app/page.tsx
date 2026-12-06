import { HomePage } from "@/components/marketing/HomePage";
import {
  getCustomerStartHref,
  getOfferedPremiumStartHref,
  isPaymentLinked,
} from "@/lib/payment/handoff";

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
