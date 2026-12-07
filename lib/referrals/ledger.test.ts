import assert from "node:assert/strict";
import { appendFile, mkdtemp, readFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";
import type { PurchaseLogRecord } from "../sheets/logPurchase.ts";
import {
  parsePurchaseRecords,
  persistPurchaseRecord,
  readPurchaseRecords,
  referralLedgerPath,
  sheetReadUrl,
} from "./ledger.ts";

function purchase(overrides: Partial<PurchaseLogRecord> = {}): PurchaseLogRecord {
  return {
    loggedAt: "2026-10-15T02:00:00.000Z",
    eventId: "evt_purchase_1",
    sessionId: "cs_test_1",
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
    paymentIntentId: "pi_test_1",
    amountRefunded: null,
    ...overrides,
  };
}

test("the ledger file stays off unless configured or the app is running", () => {
  assert.equal(referralLedgerPath({}), null);
  assert.equal(referralLedgerPath({ REFERRAL_LEDGER_PATH: "off", NODE_ENV: "production" }), null);
  assert.equal(
    referralLedgerPath({ NODE_ENV: "development" })?.endsWith(`${path.sep}data${path.sep}referral-ledger.ndjson`),
    true,
  );
});

test("purchase rows round-trip through the ledger and ignore a torn line", async () => {
  const dir = await mkdtemp(path.join(tmpdir(), "mf-ledger-"));
  const file = path.join(dir, "ledger.ndjson");
  const env = { REFERRAL_LEDGER_PATH: file };
  const row = purchase();
  const saved = await persistPurchaseRecord(row, env, async () => {
    throw new Error("fetch should not run without a sheet URL");
  });
  assert.equal(saved.ok, true);
  if (saved.ok) assert.equal(saved.skipped, true);

  const raw = await readFile(file, "utf8");
  await appendFile(file, "not-json\n", "utf8");
  const records = await readPurchaseRecords(env, async () => {
    throw new Error("no sheet");
  });
  assert.equal(records.length, 1);
  assert.equal(records[0]?.referralCode, "amy");
  assert.match(raw, /cs_test_1/);
});

test("a failed sheet post does not append the local ledger", async () => {
  const dir = await mkdtemp(path.join(tmpdir(), "mf-ledger-"));
  const file = path.join(dir, "ledger.ndjson");
  const result = await persistPurchaseRecord(
    purchase(),
    {
      REFERRAL_LEDGER_PATH: file,
      GOOGLE_SHEETS_LOG_URL: "https://example.test/sheets-log",
    },
    async () => ({ ok: false }),
  );
  assert.equal(result.ok, false);
  const records = await readPurchaseRecords({ REFERRAL_LEDGER_PATH: file });
  assert.equal(records.length, 0);
});

test("the report reader merges the file with a sheet GET and dedupes event ids", async () => {
  const dir = await mkdtemp(path.join(tmpdir(), "mf-ledger-"));
  const file = path.join(dir, "ledger.ndjson");
  const env = {
    REFERRAL_LEDGER_PATH: file,
    GOOGLE_SHEETS_LOG_URL: "https://example.test/sheets-log",
    GOOGLE_SHEETS_LOG_TOKEN: "sheet-token",
  };
  await persistPurchaseRecord(purchase(), env, async () => ({ ok: true }));
  let requested = "";
  const records = await readPurchaseRecords(env, async (url, init) => {
    requested = url;
    assert.equal(init.headers.authorization, undefined);
    return {
      ok: true,
      json: async () => ({
        records: [
          purchase(),
          purchase({
            eventId: "evt_refund_1",
            refunded: true,
            paymentStatus: "refunded",
            amountRefunded: 4700,
          }),
        ],
      }),
    };
  });
  const readUrl = new URL(requested);
  assert.equal(readUrl.origin + readUrl.pathname, "https://example.test/sheets-log");
  assert.equal(readUrl.searchParams.get("token"), "sheet-token");
  assert.equal(
    sheetReadUrl({
      GOOGLE_SHEETS_LOG_URL: "https://example.test/sheets-log?sheet=purchases",
      GOOGLE_SHEETS_LOG_TOKEN: "a+b/c",
    }),
    "https://example.test/sheets-log?sheet=purchases&token=a%2Bb%2Fc",
  );
  assert.equal(records.length, 2);
  assert.equal(records.filter((row) => row.eventId === "evt_purchase_1").length, 1);
  assert.equal(records[1]?.refunded, true);
});

test("older sheet rows without referral fields still parse", () => {
  const parsed = parsePurchaseRecords([
    {
      loggedAt: "2026-10-01T00:00:00.000Z",
      eventId: "evt_old",
      sessionId: "cs_old",
      email: null,
      amountTotal: 4700,
      currency: "AUD",
      productTier: "standard",
      productLabel: "A$47 Standard",
      paymentStatus: "paid",
    },
    { eventId: "", sessionId: "cs_skip", amountTotal: 4700 },
  ]);
  assert.equal(parsed.length, 1);
  assert.equal(parsed[0]?.referralCode, null);
  assert.equal(parsed[0]?.tester, false);
  assert.equal(parsed[0]?.refunded, false);
  assert.equal(parsed[0]?.currency, "aud");
  assert.equal(parsed[0]?.createdAt, "2026-10-01T00:00:00.000Z");
});
