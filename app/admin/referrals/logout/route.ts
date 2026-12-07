import { NextResponse } from "next/server";
import { ADMIN_REPORT_COOKIE } from "@/lib/referrals/auth";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const response = NextResponse.redirect(new URL("/admin/referrals", request.url), 303);
  response.cookies.set({
    name: ADMIN_REPORT_COOKIE,
    value: "",
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
  return response;
}
