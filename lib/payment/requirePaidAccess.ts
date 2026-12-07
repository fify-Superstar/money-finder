import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { productTierFromVerifiedAmount } from "./productTier";
import { revalidatePaidAccess, revalidatePaidAccessDetails } from "./revalidateAccess";
import type { PaidProductTier } from "./verifySession";

export async function requirePaidAccess() {
  const cookieStore = await cookies();
  if (!(await revalidatePaidAccess(cookieStore.toString())))
    redirect("/unlock");
}

/** Same paid-access gate as requirePaidAccess, plus the A$47 / A$97 tier. */
export async function requirePaidProductTier(): Promise<PaidProductTier> {
  const cookieStore = await cookies();
  const details = await revalidatePaidAccessDetails(cookieStore.toString());
  if (!details.ok) redirect("/unlock");
  return productTierFromVerifiedAmount(details.payment.amountTotal);
}
