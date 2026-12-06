import { TESTER_PURCHASE_LABEL, type PurchaseLogRecord } from "../sheets/logPurchase.ts";
import {
  DEFAULT_COMMISSION_RATE,
  registeredCreators,
  type CreatorProfile,
} from "./creators.ts";

export const PAYOUT_HOLD_DAYS = 14;
export const REPORT_TIME_ZONE = "Australia/Sydney";

const PAYOUT_HOLD_MS = PAYOUT_HOLD_DAYS * 24 * 60 * 60 * 1000;

export type ReferralSaleLine = {
  sessionId: string;
  createdAt: string;
  amountCents: number;
  refundedCents: number;
  netCents: number;
  currency: string;
  refunded: boolean;
  /** Older than 14 days and still has an amount remaining after refunds. */
  eligible: boolean;
};

export type CreatorMonthRow = {
  code: string;
  displayName: string;
  commissionRate: number;
  example: boolean;
  registered: boolean;
  month: string;
  paidCount: number;
  refundedCount: number;
  grossCents: number;
  refundedCents: number;
  netCents: number;
  commissionCents: number;
  eligibleCount: number;
  eligibleNetCents: number;
  eligibleCommissionCents: number;
  sales: ReferralSaleLine[];
};

export type ReferralReport = {
  generatedAt: string;
  holdDays: typeof PAYOUT_HOLD_DAYS;
  rows: CreatorMonthRow[];
  creators: CreatorProfile[];
  /** Paid sales with no creator code. Never includes tester checkouts. */
  unattributedPaidCount: number;
  /** Tester / A$0 checkouts left out of every total. */
  excludedTesterCount: number;
  /** Paid sales in a currency other than AUD. Left out of the A$ totals. */
  ignoredNonAudCount: number;
};

type SaleBucket = {
  purchase: PurchaseLogRecord | null;
  refunds: PurchaseLogRecord[];
};

/**
 * Per creator, per calendar month in Australia/Sydney.
 * Tester and A$0 checkouts are omitted.
 * Gross is the amount paid. Net is gross minus the amount refunded.
 * Commission is the creator's rate on net.
 * A sale is eligible for payout when it is older than 14 days and net is still above zero.
 */
export function buildReferralReport(
  records: readonly PurchaseLogRecord[],
  creators: readonly CreatorProfile[] = registeredCreators(),
  now: Date = new Date(),
): ReferralReport {
  const registry = new Map(
    registeredCreators(creators).map((creator) => [creator.code, creator]),
  );
  const buckets = collapseRecords(records);
  const grouped = new Map<string, CreatorMonthRow>();
  let unattributedPaidCount = 0;
  let excludedTesterCount = 0;
  let ignoredNonAudCount = 0;

  for (const bucket of buckets) {
    const sale = saleFromBucket(bucket, now);
    if (!sale) continue;
    if (sale.tester) {
      excludedTesterCount += 1;
      continue;
    }
    if (!sale.referralCode) {
      unattributedPaidCount += 1;
      continue;
    }
    if (sale.currency !== "aud") {
      ignoredNonAudCount += 1;
      continue;
    }

    const creator = registry.get(sale.referralCode);
    const profile: CreatorProfile = creator ?? {
      code: sale.referralCode,
      displayName: sale.referralCode,
      commissionRate: DEFAULT_COMMISSION_RATE,
    };
    const month = saleMonth(sale.createdAt);
    const key = `${profile.code}\u0000${month}`;
    const row = grouped.get(key) ?? emptyRow(profile, month, !creator);
    row.paidCount += 1;
    row.grossCents += sale.amountCents;
    row.refundedCents += sale.refundedCents;
    row.netCents += sale.netCents;
    if (sale.refundedCents > 0) {
      row.refundedCount += 1;
    }
    if (sale.eligible) {
      row.eligibleCount += 1;
      row.eligibleNetCents += sale.netCents;
    }
    row.sales.push({
      sessionId: sale.sessionId,
      createdAt: sale.createdAt,
      amountCents: sale.amountCents,
      refundedCents: sale.refundedCents,
      netCents: sale.netCents,
      currency: sale.currency,
      refunded: sale.refundedCents > 0,
      eligible: sale.eligible,
    });
    grouped.set(key, row);
  }

  const rows = [...grouped.values()]
    .map((row) => ({
      ...row,
      commissionCents: commissionCents(row.netCents, row.commissionRate),
      eligibleCommissionCents: commissionCents(
        row.eligibleNetCents,
        row.commissionRate,
      ),
      sales: row.sales.sort((a, b) => a.createdAt.localeCompare(b.createdAt)),
    }))
    .sort((a, b) => b.month.localeCompare(a.month) || a.code.localeCompare(b.code));

  return {
    generatedAt: now.toISOString(),
    holdDays: PAYOUT_HOLD_DAYS,
    rows,
    creators: registeredCreators(creators),
    unattributedPaidCount,
    excludedTesterCount,
    ignoredNonAudCount,
  };
}

export function commissionCents(netCents: number, rate: number): number {
  if (netCents <= 0 || !Number.isFinite(rate) || rate <= 0) {
    return 0;
  }
  return Math.round(netCents * rate);
}

export function isOlderThanHold(createdAt: string, now: Date): boolean {
  const created = Date.parse(createdAt);
  if (Number.isNaN(created)) return false;
  return now.getTime() - created > PAYOUT_HOLD_MS;
}

export function saleMonth(
  iso: string,
  timeZone: string = REPORT_TIME_ZONE,
): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "unknown";
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
  }).formatToParts(date);
  const year = parts.find((part) => part.type === "year")?.value ?? "0000";
  const month = parts.find((part) => part.type === "month")?.value ?? "00";
  return `${year}-${month}`;
}

export function formatAud(cents: number): string {
  const sign = cents < 0 ? "-" : "";
  const absolute = Math.abs(Math.round(cents));
  const dollars = Math.floor(absolute / 100);
  const remainder = absolute % 100;
  return `${sign}A$${dollars}.${String(remainder).padStart(2, "0")}`;
}

export function formatRate(rate: number): string {
  const percent = Math.round(rate * 1000) / 10;
  const text = Number.isInteger(percent) ? String(percent) : percent.toFixed(1);
  return `${text}%`;
}

export function formatMonthLabel(month: string): string {
  const match = /^(\d{4})-(\d{2})$/.exec(month);
  if (!match) return month;
  const date = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, 1));
  return new Intl.DateTimeFormat("en-AU", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

export function formatSaleDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat("en-AU", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: REPORT_TIME_ZONE,
  }).format(date);
}

export function referralReportToCsv(report: ReferralReport): string {
  const header = [
    "creator_code",
    "display_name",
    "month",
    "paid_sales",
    "refunded_sales",
    "gross_aud",
    "net_aud",
    "commission_rate",
    "commission_owed_aud",
    "eligible_sales",
    "eligible_net_aud",
    "eligible_commission_aud",
  ];
  const lines = [header.join(",")];
  for (const row of report.rows) {
    lines.push(
      [
        csvCell(row.code),
        csvCell(row.displayName),
        csvCell(row.month),
        String(row.paidCount),
        String(row.refundedCount),
        audNumber(row.grossCents),
        audNumber(row.netCents),
        row.commissionRate.toFixed(2),
        audNumber(row.commissionCents),
        String(row.eligibleCount),
        audNumber(row.eligibleNetCents),
        audNumber(row.eligibleCommissionCents),
      ].join(","),
    );
  }
  return `${lines.join("\n")}\n`;
}

function audNumber(cents: number): string {
  return (cents / 100).toFixed(2);
}

function csvCell(value: string): string {
  let text = value;
  if (/^[=+\-@]/.test(text)) {
    text = `'${text}`;
  }
  if (/[",\n]/.test(text)) {
    return `"${text.replaceAll('"', '""')}"`;
  }
  return text;
}

function emptyRow(
  creator: CreatorProfile,
  month: string,
  unregistered: boolean,
): CreatorMonthRow {
  return {
    code: creator.code,
    displayName: creator.displayName,
    commissionRate: creator.commissionRate,
    example: creator.example === true,
    registered: !unregistered,
    month,
    paidCount: 0,
    refundedCount: 0,
    grossCents: 0,
    refundedCents: 0,
    netCents: 0,
    commissionCents: 0,
    eligibleCount: 0,
    eligibleNetCents: 0,
    eligibleCommissionCents: 0,
    sales: [],
  };
}

type NormalSale = {
  tester: boolean;
  referralCode: string | null;
  currency: string;
  sessionId: string;
  createdAt: string;
  amountCents: number;
  refundedCents: number;
  netCents: number;
  eligible: boolean;
};

function saleFromBucket(bucket: SaleBucket, now: Date): NormalSale | null {
  const purchase = bucket.purchase;
  const refund = bucket.refunds[0] ?? null;
  const source = purchase ?? refund;
  if (!source) return null;

  const tester = isTesterRecord(purchase) || (!purchase && isTesterRecord(refund));
  const amountCents = purchase?.amountTotal ?? refund?.amountTotal ?? 0;
  const currency = (purchase?.currency ?? refund?.currency ?? "aud").toLowerCase();
  const createdAt = purchase?.createdAt || refund?.createdAt || purchase?.loggedAt || "";
  const referralCode = purchase?.referralCode ?? refund?.referralCode ?? null;
  const sessionId = purchase?.sessionId || refund?.sessionId || "";

  if (tester || amountCents <= 0) {
    return {
      tester: true,
      referralCode,
      currency,
      sessionId,
      createdAt,
      amountCents: 0,
      refundedCents: 0,
      netCents: 0,
      eligible: false,
    };
  }

  const refundedCents = Math.min(amountCents, refundedAmount(bucket, amountCents));
  const netCents = amountCents - refundedCents;
  const eligible =
    netCents > 0 && createdAt !== "" && isOlderThanHold(createdAt, now);

  return {
    tester: false,
    referralCode,
    currency,
    sessionId,
    createdAt,
    amountCents,
    refundedCents,
    netCents,
    eligible,
  };
}

function refundedAmount(bucket: SaleBucket, amountCents: number): number {
  if (bucket.refunds.length === 0) return 0;
  let total = 0;
  for (const refund of bucket.refunds) {
    const portion =
      typeof refund.amountRefunded === "number" ? refund.amountRefunded : refund.amountTotal;
    if (portion > 0) total += portion;
  }
  return Math.min(amountCents, total);
}

function isTesterRecord(record: PurchaseLogRecord | null): boolean {
  if (!record) return false;
  return (
    record.tester === true ||
    record.productLabel === TESTER_PURCHASE_LABEL ||
    record.amountTotal === 0
  );
}

function collapseRecords(records: readonly PurchaseLogRecord[]): SaleBucket[] {
  const bySession = new Map<string, SaleBucket>();
  const byIntent = new Map<string, SaleBucket>();
  const seenEvents = new Set<string>();
  const buckets: SaleBucket[] = [];

  for (const record of records) {
    if (seenEvents.has(record.eventId)) continue;
    seenEvents.add(record.eventId);
    if (!record.sessionId && !record.paymentIntentId) continue;

    let bucket: SaleBucket | undefined;
    if (record.sessionId) bucket = bySession.get(record.sessionId);
    if (!bucket && record.paymentIntentId) bucket = byIntent.get(record.paymentIntentId);
    if (!bucket) {
      bucket = { purchase: null, refunds: [] };
      buckets.push(bucket);
    }
    if (record.sessionId) bySession.set(record.sessionId, bucket);
    if (record.paymentIntentId) byIntent.set(record.paymentIntentId, bucket);

    if (record.refunded) {
      bucket.refunds.push(record);
    } else if (!bucket.purchase) {
      bucket.purchase = record;
    }
  }

  return buckets;
}
