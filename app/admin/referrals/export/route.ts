import { NextResponse, type NextRequest } from "next/server";
import {
  ADMIN_REPORT_COOKIE,
  adminCookieMatches,
  readAdminToken,
} from "@/lib/referrals/auth";
import { readPurchaseRecords } from "@/lib/referrals/ledger";
import { buildReferralReport, referralReportToCsv } from "@/lib/referrals/report";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  if (!readAdminToken()) {
    return new NextResponse("Not found", { status: 404 });
  }
  if (!adminCookieMatches(request.cookies.get(ADMIN_REPORT_COOKIE)?.value)) {
    return new NextResponse("Unauthorised", { status: 401 });
  }

  const records = await readPurchaseRecords();
  const csv = referralReportToCsv(buildReferralReport(records));
  return new NextResponse(csv, {
    status: 200,
    headers: {
      "content-type": "text/csv; charset=utf-8",
      "content-disposition": 'attachment; filename="referral-report.csv"',
      "x-robots-tag": "noindex, nofollow",
      "cache-control": "private, no-store",
    },
  });
}
