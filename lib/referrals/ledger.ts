/**
 * Readable copy of the purchase log for the referral report.
 *
 * Durable store: the existing Google Sheets logger (GOOGLE_SHEETS_LOG_URL).
 * Each purchase and each refund is POSTed as JSON, the same as before, with
 * referral fields added. No new paid service is introduced.
 *
 * The sheet URL is write-only unless the Apps Script also answers GET with
 * `{ "records": [ ...purchase records... ] }`. Apps Script cannot read the
 * Authorization header, so the GET adds `?token=` from GOOGLE_SHEETS_LOG_TOKEN.
 * That GET is what the admin report reads in production. POST still sends
 * the bearer token for loggers that can read it.
 *
 * Local and single-server runs also append NDJSON when a ledger path is set,
 * or by default in development and production at data/referral-ledger.ndjson.
 * That file is gitignored. On Vercel the filesystem does not survive between
 * instances, so it is not the production store. Set REFERRAL_LEDGER_PATH=off
 * to skip the file. An explicit path is used as given, including in tests.
 */

import { appendFile, mkdir, readFile } from "node:fs/promises";
import path from "node:path";
import {
  logPurchaseToGoogleSheet,
  TESTER_PURCHASE_LABEL,
  type EnvLike,
  type FetchLike,
  type PurchaseLogRecord,
  type PurchaseLogResult,
} from "../sheets/logPurchase.ts";
import { normalizeReferralCode } from "./code.ts";

export type { PurchaseLogRecord };

const DEFAULT_LEDGER_PATH = path.join(process.cwd(), "data", "referral-ledger.ndjson");

export function referralLedgerPath(env: EnvLike = process.env): string | null {
  const configured = env.REFERRAL_LEDGER_PATH?.trim();
  if (configured === "off") {
    return null;
  }
  if (configured) {
    return configured;
  }
  if (env.NODE_ENV === "development" || env.NODE_ENV === "production") {
    return DEFAULT_LEDGER_PATH;
  }
  return null;
}

export async function appendReferralLedger(
  record: PurchaseLogRecord,
  env: EnvLike = process.env,
): Promise<void> {
  const filePath = referralLedgerPath(env);
  if (!filePath) {
    return;
  }
  try {
    await mkdir(/*turbopackIgnore: true*/ path.dirname(filePath), { recursive: true });
    await appendFile(/*turbopackIgnore: true*/ filePath, `${JSON.stringify(record)}\n`, "utf8");
  } catch {
    // A read-only serverless filesystem is not the durable log.
  }
}

/**
 * Posts to Google Sheets (existing behaviour, including the skip when no URL
 * is configured) and, when that succeeds, appends the readable ledger file.
 */
export async function persistPurchaseRecord(
  record: PurchaseLogRecord,
  env: EnvLike = process.env,
  fetchImpl: FetchLike = fetch,
): Promise<PurchaseLogResult> {
  const result = await logPurchaseToGoogleSheet(record, env, fetchImpl);
  if (result.ok) {
    await appendReferralLedger(record, env);
  }
  return result;
}

type SheetResponse = {
  ok: boolean;
  json: () => Promise<unknown>;
};

export type SheetFetch = (
  input: string,
  init: { method: string; headers: Record<string, string> },
) => Promise<SheetResponse>;

export function parsePurchaseRecords(body: unknown): PurchaseLogRecord[] {
  const rows = Array.isArray(body)
    ? body
    : body &&
        typeof body === "object" &&
        "records" in body &&
        Array.isArray((body as { records: unknown }).records)
      ? (body as { records: unknown[] }).records
      : null;
  if (!rows) {
    return [];
  }
  return rows.flatMap((row) => {
    const parsed = parsePurchaseRecord(row);
    return parsed ? [parsed] : [];
  });
}

function parsePurchaseRecord(value: unknown): PurchaseLogRecord | null {
  if (!value || typeof value !== "object") {
    return null;
  }
  const row = value as Partial<PurchaseLogRecord>;
  if (typeof row.eventId !== "string" || row.eventId.trim() === "") {
    return null;
  }
  if (typeof row.sessionId !== "string") {
    return null;
  }
  if (typeof row.amountTotal !== "number" || !Number.isFinite(row.amountTotal)) {
    return null;
  }

  const productLabel = isProductLabel(row.productLabel)
    ? row.productLabel
    : row.productTier === "premium"
      ? "A$97 Premium"
      : "A$47 Standard";
  const tester =
    row.tester === true ||
    productLabel === TESTER_PURCHASE_LABEL ||
    row.amountTotal === 0;
  const refunded = row.refunded === true || row.paymentStatus === "refunded";
  const loggedAt = typeof row.loggedAt === "string" ? row.loggedAt : "";

  return {
    loggedAt,
    eventId: row.eventId,
    sessionId: row.sessionId,
    email: typeof row.email === "string" ? row.email : null,
    amountTotal: row.amountTotal,
    currency: typeof row.currency === "string" ? row.currency.toLowerCase() : "aud",
    productTier: row.productTier === "premium" ? "premium" : "standard",
    productLabel: tester ? TESTER_PURCHASE_LABEL : productLabel,
    paymentStatus: typeof row.paymentStatus === "string" ? row.paymentStatus : "",
    referralCode: normalizeReferralCode(
      typeof row.referralCode === "string" ? row.referralCode : null,
    ),
    createdAt: typeof row.createdAt === "string" && row.createdAt ? row.createdAt : loggedAt,
    tester,
    refunded,
    paymentIntentId:
      typeof row.paymentIntentId === "string" && row.paymentIntentId.trim()
        ? row.paymentIntentId.trim()
        : null,
    amountRefunded:
      typeof row.amountRefunded === "number" && Number.isFinite(row.amountRefunded)
        ? row.amountRefunded
        : refunded
          ? row.amountTotal
          : null,
  };
}

function isProductLabel(
  value: unknown,
): value is PurchaseLogRecord["productLabel"] {
  return (
    value === "A$47 Standard" ||
    value === "A$97 Premium" ||
    value === TESTER_PURCHASE_LABEL
  );
}

async function readLedgerFile(env: EnvLike): Promise<PurchaseLogRecord[]> {
  const filePath = referralLedgerPath(env);
  if (!filePath) {
    return [];
  }
  try {
    const raw = await readFile(/*turbopackIgnore: true*/ filePath, "utf8");
    const rows: unknown[] = [];
    for (const line of raw.split("\n")) {
      const trimmed = line.trim();
      if (!trimmed) continue;
      try {
        rows.push(JSON.parse(trimmed));
      } catch {
        // Skip a torn line rather than failing the report.
      }
    }
    return parsePurchaseRecords(rows);
  } catch {
    return [];
  }
}

function sheetUrl(env: EnvLike): string | null {
  const raw = env.GOOGLE_SHEETS_LOG_URL?.trim() ?? "";
  if (!raw) return null;
  try {
    const url = new URL(raw);
    if (url.protocol !== "https:") return null;
    return url.toString();
  } catch {
    return null;
  }
}

/** Query parameter Apps Script doGet can read. Not sent as Authorization. */
export const SHEETS_LOG_TOKEN_QUERY = "token";

export function sheetReadUrl(env: EnvLike): string | null {
  const base = sheetUrl(env);
  if (!base) return null;
  const token = env.GOOGLE_SHEETS_LOG_TOKEN?.trim() ?? "";
  if (!token) return base;
  const url = new URL(base);
  url.searchParams.set(SHEETS_LOG_TOKEN_QUERY, token);
  return url.toString();
}

async function readLedgerSheet(
  env: EnvLike,
  fetchImpl: SheetFetch,
): Promise<PurchaseLogRecord[]> {
  const url = sheetReadUrl(env);
  if (!url) return [];
  const headers: Record<string, string> = { accept: "application/json" };
  try {
    const response = await fetchImpl(url, { method: "GET", headers });
    if (!response.ok) return [];
    return parsePurchaseRecords(await response.json());
  } catch {
    return [];
  }
}

export async function readPurchaseRecords(
  env: EnvLike = process.env,
  fetchImpl: SheetFetch = fetch,
): Promise<PurchaseLogRecord[]> {
  const [fromFile, fromSheet] = await Promise.all([
    readLedgerFile(env),
    readLedgerSheet(env, fetchImpl),
  ]);
  const seen = new Set<string>();
  const records: PurchaseLogRecord[] = [];
  for (const record of [...fromFile, ...fromSheet]) {
    if (seen.has(record.eventId)) continue;
    seen.add(record.eventId);
    records.push(record);
  }
  return records;
}
