const INCOME_ABOVE_TARGET_EXPLANATION =
  "Eligible match; your income target is above the listed opportunity potential.";
const INCOME_COMPATIBLE_EXPLANATION =
  "Eligible match; the listed income potential is compatible with your target.";

/** Same wording the paid Money Map shows. Internal fit notes stay off the page. */
export function customerFacingExplanation(explanation: string): string {
  return explanation
    .replaceAll(
      INCOME_ABOVE_TARGET_EXPLANATION,
      "The extra income you wanted is higher than this opportunity's listed range.",
    )
    .replaceAll(
      INCOME_COMPATIBLE_EXPLANATION,
      "This opportunity's listed income range is in line with the extra income you wanted.",
    );
}
