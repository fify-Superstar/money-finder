import type { Metadata } from "next";
import { PreviewFlow } from "@/components/preview/PreviewFlow";
import { getCustomerStartHref } from "@/lib/payment/handoff";

export const metadata: Metadata = {
  title: "Free preview — Money Finder",
  description:
    "Answer four questions and see one income-idea match. The full 12-question Money Map stays behind the A$47 checkout.",
};

export default function PreviewPage() {
  return <PreviewFlow standardHref={getCustomerStartHref()} />;
}
