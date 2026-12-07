import type { Metadata } from "next";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { ReferralReportView } from "@/components/admin/ReferralReport";
import { Container } from "@/components/layout/Container";
import { Button } from "@/components/ui/Button";
import {
  ADMIN_REPORT_COOKIE,
  adminCookieMatches,
  readAdminToken,
} from "@/lib/referrals/auth";
import { readPurchaseRecords } from "@/lib/referrals/ledger";
import { buildReferralReport } from "@/lib/referrals/report";

export const metadata: Metadata = {
  title: "Referral report — Money Finder",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export default async function ReferralReportPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  if (!readAdminToken()) {
    notFound();
  }

  const [params, cookieStore] = await Promise.all([searchParams, cookies()]);
  if (!adminCookieMatches(cookieStore.get(ADMIN_REPORT_COOKIE)?.value)) {
    return (
      <Container className="py-10">
        <div className="mx-auto max-w-md space-y-6">
          <header className="space-y-3">
            <p className="text-sm font-medium uppercase tracking-[0.16em] text-copper">
              Private
            </p>
            <h1 className="text-3xl font-medium tracking-tight text-ink">
              Referral report
            </h1>
            <p className="text-sm leading-relaxed text-muted">
              Enter the report password to view creator sales.
            </p>
          </header>
          {params.error === "1" ? (
            <p role="alert" className="text-sm text-danger">
              That password did not match.
            </p>
          ) : null}
          <form method="post" action="/admin/referrals/login" className="space-y-4">
            <div className="space-y-2">
              <label htmlFor="report-password" className="block text-sm font-medium text-ink">
                Password
              </label>
              <input
                id="report-password"
                name="password"
                type="password"
                autoComplete="current-password"
                required
                className="min-h-11 w-full rounded-2xl border border-line bg-paper px-4 text-base text-ink"
              />
            </div>
            <Button type="submit">View report</Button>
          </form>
        </div>
      </Container>
    );
  }

  const records = await readPurchaseRecords();
  const report = buildReferralReport(records);

  return (
    <Container className="py-10">
      <ReferralReportView
        report={report}
        exampleData={process.env.REFERRAL_REPORT_EXAMPLE === "1"}
      />
    </Container>
  );
}
