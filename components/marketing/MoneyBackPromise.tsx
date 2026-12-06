import { filled, business } from "@/lib/site/business";

/** Shown beside A$47 checkout only. Hidden until a refund policy is published. */
export function MoneyBackPromise({
  className = "text-sm leading-relaxed",
}: {
  className?: string;
}) {
  if (!filled(business.refundPolicy)) return null;
  return (
    <p className={className}>
      <a href="/terms#refunds" className="underline hover:text-ink">
        14-day money-back promise
      </a>
    </p>
  );
}
