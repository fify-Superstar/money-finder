import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { fileURLToPath } from "node:url";
import type { PurchaseLogRecord } from "../sheets/logPurchase.ts";
import { publicPages } from "../site/publicSite.ts";
import { CREATORS } from "./creators.ts";
import {
  buildReferralReport,
  commissionCents,
  formatAud,
  isOlderThanHold,
  referralReportToCsv,
} from "./report.ts";

const NOW = new Date("2026-12-06T00:00:00.000Z");
const HOLD_MS = 14 * 24 * 60 * 60 * 1000;

function purchase(overrides: Partial<PurchaseLogRecord> = {}): PurchaseLogRecord {
  return {
    loggedAt: "2026-10-15T02:00:00.000Z",
    eventId: "evt_purchase",
    sessionId: "cs_purchase",
    email: "buyer@example.test",
    amountTotal: 4700,
    currency: "aud",
    productTier: "standard",
    productLabel: "A$47 Standard",
    paymentStatus: "paid",
    referralCode: "amy",
    createdAt: "2026-10-15T02:00:00.000Z",
    tester: false,
    refunded: false,
    paymentIntentId: "pi_purchase",
    amountRefunded: null,
    ...overrides,
  };
}

const creators = [
  ...CREATORS,
  { code: "bri", displayName: "Bri", commissionRate: 0.25 },
];

test("the example creator is marked as an example and uses a 30% rate", () => {
  const example = CREATORS.find((creator) => creator.code === "amy");
  assert.equal(example?.example, true);
  assert.equal(example?.displayName, "Amy Example");
  assert.equal(example?.commissionRate, 0.3);
  assert.equal(JSON.stringify(CREATORS).includes("sole trader"), false);
});

test("report maths exclude testers, subtract refunds, and hold payouts for 14 days", () => {
  const records: PurchaseLogRecord[] = [
    purchase({
      eventId: "evt_oct_paid",
      sessionId: "cs_oct_paid",
      paymentIntentId: "pi_oct_paid",
      createdAt: "2026-10-15T02:00:00.000Z",
    }),
    purchase({
      eventId: "evt_oct_refunded",
      sessionId: "cs_oct_refunded",
      paymentIntentId: "pi_oct_refunded",
      createdAt: "2026-10-20T02:00:00.000Z",
    }),
    purchase({
      eventId: "evt_oct_refund",
      sessionId: "cs_oct_refunded",
      paymentIntentId: "pi_oct_refunded",
      refunded: true,
      paymentStatus: "refunded",
      amountRefunded: 4700,
      createdAt: "2026-10-20T02:00:00.000Z",
    }),
    purchase({
      eventId: "evt_nov_recent",
      sessionId: "cs_nov_recent",
      paymentIntentId: "pi_nov_recent",
      createdAt: "2026-11-28T02:00:00.000Z",
    }),
    purchase({
      eventId: "evt_tester",
      sessionId: "cs_tester",
      paymentIntentId: "pi_tester",
      amountTotal: 0,
      productLabel: "tester/A$0",
      paymentStatus: "no_payment_required",
      tester: true,
      referralCode: "amy",
      createdAt: "2026-10-01T02:00:00.000Z",
    }),
    purchase({
      eventId: "evt_sam",
      sessionId: "cs_sam",
      paymentIntentId: "pi_sam",
      referralCode: "sam",
      createdAt: "2026-10-01T02:00:00.000Z",
    }),
    purchase({
      eventId: "evt_plain",
      sessionId: "cs_plain",
      paymentIntentId: "pi_plain",
      referralCode: null,
      createdAt: "2026-10-01T02:00:00.000Z",
    }),
    purchase({
      eventId: "evt_usd",
      sessionId: "cs_usd",
      paymentIntentId: "pi_usd",
      currency: "usd",
      createdAt: "2026-10-01T02:00:00.000Z",
    }),
    purchase({
      eventId: "evt_bri",
      sessionId: "cs_bri",
      paymentIntentId: "pi_bri",
      referralCode: "bri",
      createdAt: "2026-10-01T02:00:00.000Z",
    }),
    purchase({
      eventId: "evt_bri_refund",
      sessionId: "",
      paymentIntentId: "pi_bri",
      referralCode: "bri",
      refunded: true,
      paymentStatus: "refunded",
      amountTotal: 4700,
      amountRefunded: 1000,
      createdAt: "2026-10-01T02:00:00.000Z",
    }),
    purchase({
      eventId: "evt_oct_paid",
      sessionId: "cs_oct_paid",
      amountTotal: 9999,
    }),
  ];

  const report = buildReferralReport(records, creators, NOW);
  const amyOctober = report.rows.find((row) => row.code === "amy" && row.month === "2026-10");
  const amyNovember = report.rows.find((row) => row.code === "amy" && row.month === "2026-11");
  const briOctober = report.rows.find((row) => row.code === "bri" && row.month === "2026-10");
  const samOctober = report.rows.find((row) => row.code === "sam" && row.month === "2026-10");

  assert.ok(amyOctober);
  assert.equal(amyOctober.example, true);
  assert.equal(amyOctober.paidCount, 2);
  assert.equal(amyOctober.refundedCount, 1);
  assert.equal(amyOctober.grossCents, 9400);
  assert.equal(amyOctober.refundedCents, 4700);
  assert.equal(amyOctober.netCents, 4700);
  assert.equal(amyOctober.commissionCents, 1410);
  assert.equal(amyOctober.eligibleCount, 1);
  assert.equal(amyOctober.eligibleNetCents, 4700);
  assert.equal(amyOctober.eligibleCommissionCents, 1410);
  assert.equal(
    amyOctober.sales.find((sale) => sale.sessionId === "cs_oct_paid")?.eligible,
    true,
  );
  assert.equal(
    amyOctober.sales.find((sale) => sale.sessionId === "cs_oct_refunded")?.eligible,
    false,
  );
  assert.equal(amyOctober.sales.some((sale) => sale.sessionId === "cs_tester"), false);

  assert.ok(amyNovember);
  assert.equal(amyNovember.paidCount, 1);
  assert.equal(amyNovember.refundedCount, 0);
  assert.equal(amyNovember.netCents, 4700);
  assert.equal(amyNovember.commissionCents, 1410);
  assert.equal(amyNovember.eligibleCount, 0);
  assert.equal(amyNovember.eligibleNetCents, 0);

  assert.ok(briOctober);
  assert.equal(briOctober.paidCount, 1);
  assert.equal(briOctober.refundedCount, 1);
  assert.equal(briOctober.grossCents, 4700);
  assert.equal(briOctober.refundedCents, 1000);
  assert.equal(briOctober.netCents, 3700);
  assert.equal(briOctober.commissionCents, 925);
  assert.equal(briOctober.eligibleCount, 1);
  assert.equal(briOctober.eligibleNetCents, 3700);
  assert.equal(briOctober.commissionRate, 0.25);

  assert.ok(samOctober);
  assert.equal(samOctober.registered, false);
  assert.equal(samOctober.displayName, "sam");
  assert.equal(samOctober.commissionRate, 0.3);
  assert.equal(samOctober.netCents, 4700);

  assert.equal(report.excludedTesterCount, 1);
  assert.equal(report.unattributedPaidCount, 1);
  assert.equal(report.ignoredNonAudCount, 1);
  assert.equal(formatAud(1410), "A$14.10");
  assert.equal(commissionCents(100, 1 / 3), 33);

  const csv = referralReportToCsv(report);
  assert.match(csv, /amy,Amy Example,2026-10,2,1,94.00,47.00,0.30,14.10,1,47.00,14.10/);
  assert.doesNotMatch(csv, /cs_tester/);
});

test("a sale is eligible only when it is strictly older than 14 days and not fully refunded", () => {
  const exactly = new Date(NOW.getTime() - HOLD_MS).toISOString();
  const older = new Date(NOW.getTime() - HOLD_MS - 1).toISOString();
  assert.equal(isOlderThanHold(exactly, NOW), false);
  assert.equal(isOlderThanHold(older, NOW), true);

  const borderline = buildReferralReport(
    [
      purchase({
        eventId: "evt_exact",
        sessionId: "cs_exact",
        createdAt: exactly,
      }),
    ],
    creators,
    NOW,
  );
  assert.equal(borderline.rows[0]?.eligibleCount, 0);

  const ready = buildReferralReport(
    [
      purchase({
        eventId: "evt_older",
        sessionId: "cs_older",
        createdAt: older,
      }),
    ],
    creators,
    NOW,
  );
  assert.equal(ready.rows[0]?.eligibleCount, 1);
});

test("the admin report is not in the sitemap and is disallowed for crawlers", () => {
  const paths = publicPages().map((page) => page.path);
  assert.equal(paths.some((path) => path.startsWith("/admin")), false);
  const robotsSource = readFileSync(
    fileURLToPath(new URL("../../app/robots.ts", import.meta.url)),
    "utf8",
  );
  assert.match(robotsSource, /\/admin/);
  const pageSource = readFileSync(
    fileURLToPath(new URL("../../app/admin/referrals/page.tsx", import.meta.url)),
    "utf8",
  );
  assert.match(pageSource, /index:\s*false/);
  const proxySource = readFileSync(
    fileURLToPath(new URL("../../proxy.ts", import.meta.url)),
    "utf8",
  );
  assert.match(proxySource, /noindex/);
});
