export const MIX_WORKING_STYLE = "I prefer a mix of both";
export const ALONE_WORKING_STYLE = "I prefer working alone remotely";
export const PROJECT_WORKING_STYLE = "I prefer project-based work with deadlines";
export const OTHER_GOAL = "Other";

export const NEUTRAL_GOAL_FIT = 0.6;
export const AVOIDANCE_PENALTY = 18;
export const ASSET_BOOST_ONE = 6;
export const ASSET_BOOST_SEVERAL = 10;

export const INCOME_OVERLAP =
  "The listed income range overlaps the extra income you said you wanted.";
export const INCOME_ABOVE =
  "The listed income range sits above the extra income you said you wanted.";
export const INCOME_BELOW =
  "The listed income range is below the extra income you said you wanted.";

export type IncomeRelation = "unspecified" | "overlaps" | "above" | "below";

/**
 * A buyer who will mix people and solo work can do any listed style.
 * "Independently" also covers catalog rows tagged only as project work,
 * because that style is not offered on the quiz.
 */
export function workStyleMatches(
  buyerStyle: string,
  opportunityStyles: readonly string[],
): boolean {
  if (buyerStyle === MIX_WORKING_STYLE) {
    return true;
  }
  if (opportunityStyles.includes(buyerStyle)) {
    return true;
  }
  if (
    buyerStyle === ALONE_WORKING_STYLE &&
    opportunityStyles.includes(PROJECT_WORKING_STYLE)
  ) {
    return true;
  }
  return false;
}

/** "Other" is not a miss. It is too vague to reward or punish a goal. */
export function goalFitScore(
  buyerGoal: string,
  opportunityGoals: readonly string[],
): number {
  if (buyerGoal === OTHER_GOAL || buyerGoal.trim() === "") {
    return NEUTRAL_GOAL_FIT;
  }
  return opportunityGoals.includes(buyerGoal) ? 1 : 0.2;
}

/**
 * Blank optional income is a full neutral weight, not a 20-point penalty.
 * A higher or lower band loses points with the distance between scores.
 */
export function incomeFit(respIncome: number, oppIncome: number): number {
  if (respIncome <= 0) {
    return 1;
  }
  if (oppIncome <= 0) {
    return 0.5;
  }
  return Math.max(0, 1 - Math.abs(respIncome - oppIncome) / 4);
}

export function incomeRelation(input: {
  specified: boolean;
  userMin: number;
  userMax: number;
  opportunityMin: number;
  opportunityMax: number;
}): IncomeRelation {
  if (!input.specified) {
    return "unspecified";
  }
  const overlaps =
    input.userMax >= input.opportunityMin &&
    input.userMin <= input.opportunityMax;
  if (overlaps) {
    return "overlaps";
  }
  if (input.opportunityMin > input.userMax) {
    return "above";
  }
  return "below";
}

export function incomeRelationSentence(relation: IncomeRelation): string | null {
  if (relation === "overlaps") return INCOME_OVERLAP;
  if (relation === "above") return INCOME_ABOVE;
  if (relation === "below") return INCOME_BELOW;
  return null;
}

export function assetBoost(
  assets: string,
  keywords: readonly string[] | undefined,
): number {
  const haystack = assets.toLowerCase();
  if (!haystack.trim() || !keywords?.length) {
    return 0;
  }
  const hits = keywords.filter((keyword) =>
    haystack.includes(keyword.toLowerCase()),
  );
  if (hits.length === 0) return 0;
  if (hits.length === 1) return ASSET_BOOST_ONE;
  return ASSET_BOOST_SEVERAL;
}

export function matchingAvoidances(
  selected: readonly string[],
  listed: readonly string[] | undefined,
): string[] {
  if (!listed?.length || selected.length === 0) return [];
  return listed.filter((item) => selected.includes(item));
}
