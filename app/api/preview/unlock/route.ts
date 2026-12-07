import { NextResponse } from "next/server";
import { handlePreviewUnlock } from "@/lib/preview/handlers";
import { createRateLimitStore } from "@/lib/preview/rateLimit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const store = createRateLimitStore();

export async function POST(request: Request) {
  const result = await handlePreviewUnlock(request, { store });
  return NextResponse.json(result.body, {
    status: result.status,
    headers: {
      "Cache-Control": "no-store",
      ...result.headers,
    },
  });
}
