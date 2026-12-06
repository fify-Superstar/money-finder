import { AssessmentProvider } from "@/lib/assessment";
import { readPaidSessionId } from "@/lib/payment/readPaidSessionId";
import type { ReactNode } from "react";

export default async function AssessmentLayout({
  children,
}: {
  children: ReactNode;
}) {
  const sessionId = await readPaidSessionId();
  return (
    <AssessmentProvider sessionId={sessionId}>{children}</AssessmentProvider>
  );
}
