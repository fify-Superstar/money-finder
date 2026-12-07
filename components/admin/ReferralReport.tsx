import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import {
  formatAud,
  formatMonthLabel,
  formatRate,
  formatSaleDate,
  type ReferralReport,
} from "@/lib/referrals/report";

type ReferralReportViewProps = {
  report: ReferralReport;
  exampleData: boolean;
};

export function ReferralReportView({
  report,
  exampleData,
}: ReferralReportViewProps) {
  return (
    <div className="space-y-6">
      <header className="space-y-3">
        <p className="text-sm font-medium uppercase tracking-[0.16em] text-copper">
          Private
        </p>
        <h1 className="text-3xl font-medium tracking-tight text-ink">
          Creator referrals
        </h1>
        <p className="text-sm leading-relaxed text-muted">
          Paid sales by creator and month. Net is the amount paid minus the
          amount refunded. A sale can be paid out once it is more than{" "}
          {report.holdDays} days old and still has an amount remaining.
          Tester checkouts are left out.
        </p>
      </header>

      {exampleData ? (
        <p className="rounded-2xl border border-copper bg-cream px-4 py-3 text-sm leading-relaxed text-ink">
          <strong>Example data.</strong> These figures are fake and are not real
          sales.
        </p>
      ) : null}

      <section className="space-y-3" aria-labelledby="creator-list-heading">
        <h2 id="creator-list-heading" className="text-lg font-medium text-ink">
          Creators
        </h2>
        <ul className="space-y-2">
          {report.creators.map((creator) => (
            <li
              key={creator.code}
              className="rounded-2xl border border-line bg-cream px-4 py-3 text-sm leading-relaxed"
            >
              <span className="font-medium text-ink">{creator.displayName}</span>
              <span className="text-muted"> · {creator.code}</span>
              <span className="text-muted"> · {formatRate(creator.commissionRate)}</span>
              {creator.example ? (
                <span className="ml-2 inline-flex rounded-full border border-copper px-2 py-0.5 text-xs uppercase tracking-wide text-copper">
                  Example
                </span>
              ) : null}
            </li>
          ))}
        </ul>
      </section>

      {report.rows.length === 0 ? (
        <p className="text-sm leading-relaxed text-muted">
          No commissionable sales in the log yet.
        </p>
      ) : (
        <div className="space-y-4">
          {report.rows.map((row) => (
            <Card key={`${row.code}-${row.month}`} className="space-y-4">
              <div>
                <p className="text-sm text-muted">{formatMonthLabel(row.month)}</p>
                <h2 className="mt-1 text-xl font-medium text-ink">
                  {row.displayName}
                  {row.example ? (
                    <span className="ml-2 align-middle text-xs font-medium uppercase tracking-wide text-copper">
                      Example
                    </span>
                  ) : null}
                </h2>
                <p className="mt-1 text-sm text-muted">
                  {row.code} · {formatRate(row.commissionRate)}
                  {row.registered
                    ? ""
                    : " · not in the creator list, so the default rate applies"}
                </p>
              </div>
              <dl className="grid grid-cols-2 gap-x-3 gap-y-4">
                <Stat label="Paid sales" value={String(row.paidCount)} />
                <Stat label="Refunded" value={String(row.refundedCount)} />
                <Stat label="Gross" value={formatAud(row.grossCents)} />
                <Stat label="Net" value={formatAud(row.netCents)} />
                <Stat
                  label="Commission owed"
                  value={formatAud(row.commissionCents)}
                />
                <Stat
                  label="Eligible for payout"
                  value={formatAud(row.eligibleNetCents)}
                />
              </dl>
              <p className="text-sm leading-relaxed text-muted">
                {row.eligibleCount}{" "}
                {row.eligibleCount === 1 ? "sale is" : "sales are"} older than{" "}
                {report.holdDays} days and still payable. Eligible commission{" "}
                {formatAud(row.eligibleCommissionCents)}.
              </p>
              <ul className="space-y-3 border-t border-line pt-4">
                {row.sales.map((sale) => (
                  <li key={sale.sessionId} className="text-sm leading-relaxed">
                    <p className="break-all font-medium text-ink">{sale.sessionId}</p>
                    <p className="text-muted">
                      {formatSaleDate(sale.createdAt)} · {formatAud(sale.amountCents)}
                      {sale.refunded
                        ? ` · Refunded ${formatAud(sale.refundedCents)}`
                        : sale.eligible
                          ? " · Eligible for payout"
                          : ` · Within ${report.holdDays} days`}
                    </p>
                  </li>
                ))}
              </ul>
            </Card>
          ))}
        </div>
      )}

      <p className="text-sm leading-relaxed text-muted">
        {report.excludedTesterCount} tester{" "}
        {report.excludedTesterCount === 1 ? "checkout" : "checkouts"} excluded.
        A$0 sessions are not commissionable.
        {report.unattributedPaidCount > 0
          ? ` ${report.unattributedPaidCount} paid ${report.unattributedPaidCount === 1 ? "sale has" : "sales have"} no creator code.`
          : ""}
        {report.ignoredNonAudCount > 0
          ? ` ${report.ignoredNonAudCount} paid ${report.ignoredNonAudCount === 1 ? "sale is" : "sales are"} in another currency and left out of the A$ totals.`
          : ""}
      </p>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <Button href="/admin/referrals/export" variant="secondary">
          Download CSV
        </Button>
        <form method="post" action="/admin/referrals/logout">
          <Button type="submit" variant="ghost">
            Sign out
          </Button>
        </form>
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs uppercase tracking-wide text-muted">{label}</dt>
      <dd className="mt-1 text-lg font-medium text-ink">{value}</dd>
    </div>
  );
}
