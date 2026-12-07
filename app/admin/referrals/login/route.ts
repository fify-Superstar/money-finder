import { NextResponse } from "next/server";
import {
  ADMIN_REPORT_COOKIE,
  ADMIN_REPORT_MAX_AGE_SECONDS,
  adminSessionValue,
  readAdminToken,
  tokenMatches,
} from "@/lib/referrals/auth";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const expected = readAdminToken();
  if (!expected) {
    return new NextResponse(null, { status: 404 });
  }

  const form = await request.formData();
  const password = String(form.get("password") ?? "");
  if (!tokenMatches(password, expected)) {
    const retry = new URL("/admin/referrals", request.url);
    retry.searchParams.set("error", "1");
    return NextResponse.redirect(retry, 303);
  }

  const response = NextResponse.redirect(new URL("/admin/referrals", request.url), 303);
  response.cookies.set({
    name: ADMIN_REPORT_COOKIE,
    value: adminSessionValue(expected),
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: ADMIN_REPORT_MAX_AGE_SECONDS,
  });
  return response;
}
