import type { Metadata } from "next";
import { cookies } from "next/headers";
import { PreviewFlow } from "@/components/preview/PreviewFlow";
import { standardHrefForVisit } from "@/lib/referrals/checkoutLink";
import { REFERRAL_COOKIE_NAME } from "@/lib/referrals/code";

export const metadata: Metadata = {
  title: "Free preview — Money Finder",
  description:
    "Answer four questions and see one income-idea match. The full 12-question Money Map stays behind the A$47 checkout.",
};

export default async function PreviewPage({
  searchParams,
}: {
  searchParams: Promise<{ ref?: string | string[] }>;
}) {
  const [params, cookieStore] = await Promise.all([searchParams, cookies()]);
  const standardHref = standardHrefForVisit(
    params.ref,
    cookieStore.get(REFERRAL_COOKIE_NAME)?.value,
  );

  return <PreviewFlow standardHref={standardHref} />;
}
