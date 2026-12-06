import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { allowProtectedRequest, checkoutReturnPath, isProtectedPath } from "@/lib/payment/gate";
import { applyReferralCookie, REFERRAL_QUERY_PARAM } from "@/lib/referrals/code";

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  let response: NextResponse;

  const returnPath = checkoutReturnPath(
    pathname,
    request.nextUrl.searchParams.get("session_id"),
  );
  if (returnPath) {
    response = NextResponse.redirect(new URL(returnPath, request.url));
  } else {
    const allowed = await allowProtectedRequest(
      pathname,
      request.headers.get("cookie"),
    );
    if (!allowed) {
      response = NextResponse.redirect(new URL("/unlock", request.url));
    } else {
      response = NextResponse.next();
      if (isProtectedPath(pathname)) {
        response.headers.set("Cache-Control", "private, no-store");
      }
    }
  }

  applyReferralCookie(
    response,
    request.nextUrl.searchParams.getAll(REFERRAL_QUERY_PARAM),
    request.nextUrl.protocol === "https:",
  );

  if (pathname === "/admin" || pathname.startsWith("/admin/")) {
    response.headers.set("X-Robots-Tag", "noindex, nofollow");
    response.headers.set("Cache-Control", "private, no-store");
  }

  return response;
}

export const config = {
  matcher: [
    "/((?!api/|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};
