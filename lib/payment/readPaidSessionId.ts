import "server-only";
import { cookies } from "next/headers";
import {
  ACCESS_COOKIE_NAME,
  readAccessSigningSecret,
  verifyAccessToken,
} from "./accessCookie";

/** Session id from an already-verified access cookie. Does not grant access. */
export async function readPaidSessionId(): Promise<string | null> {
  const cookieStore = await cookies();
  const access = await verifyAccessToken(
    cookieStore.get(ACCESS_COOKIE_NAME)?.value,
    readAccessSigningSecret(),
  );
  return access?.sessionId ?? null;
}
