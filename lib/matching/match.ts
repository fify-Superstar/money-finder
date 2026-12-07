import type { AssessmentAnswers } from "../assessment/types.ts";
import { mapAssessmentAnswers } from "./mapAnswers.ts";
import { OPPORTUNITIES } from "./catalog.ts";
import {
  INELIGIBLE_EXPLANATION,
  MISMATCH_FIT,
  SCORE_WEIGHTS,
  type DimensionFits,
  type MappedAnswers,
  type MatchReport,
  type Opportunity,
  type OpportunityMatch,
} from "./types.ts";
import {
  assetBoost,
  goalFitScore,
  incomeFit,
  incomeRelation,
  incomeRelationSentence,
  matchingAvoidances,
  AVOIDANCE_PENALTY,
  workStyleMatches,
} from "./fit.ts";
import {
  opportunityIdealTimeHours,
  opportunityIncomeScore,
} from "./v9Fields.ts";

function roundScore(value: number): number {
  return Math.round(value * 10) / 10;
}

export function passesHardConstraints(
  mapped: MappedAnswers,
  opportunity: Opportunity,
): boolean {
  if (matchingAvoidances(mapped.avoidances, opportunity.blockedBy).length > 0) {
    return false;
  }
  return (
    mapped.budgetDollars >= opportunity.minBudgetDollars &&
    mapped.timeHours >= opportunity.minTimeHours &&
    mapped.riskTolerance >= opportunity.riskRequirement
  );
}

export function timeFit(
  respTime: number,
  minTime: number,
  idealTime: number,
): number {
  if (idealTime === minTime) {
    return 1;
  }
  if (respTime >= idealTime) {
    return 1;
  }
  return Math.max(0, (respTime - minTime) / (idealTime - minTime));
}

export function equalityFit(matched: boolean): number {
  return matched ? 1 : MISMATCH_FIT;
}

export function riskFit(respRisk: number, oppRisk: number): number {
  return 1 - Math.abs(respRisk - oppRisk) / 4;
}

export function techFit(respTech: number, oppTech: number): number {
  if (respTech >= oppTech) {
    return 1;
  }
  return Math.max(0, 1 - (oppTech - respTech) / 4);
}

export { incomeFit };

/** Catalog row order is not a ranking signal. */
export function tieScore(score: number, _catalogIndex: number): number {
  return score;
}

export function scoreDimensionFits(
  mapped: MappedAnswers,
  opportunity: Opportunity,
): DimensionFits {
  const eligible = passesHardConstraints(mapped, opportunity);
  const oppIncome = opportunityIncomeScore(opportunity);
  const income = incomeFit(mapped.desiredIncomeScore, oppIncome);
  const specified = mapped.desiredIncomeLabel.trim().length > 0;
  const relation = specified
    ? incomeRelation({
        specified,
        userMin: mapped.desiredIncomeMin,
        userMax: mapped.desiredIncomeMax,
        opportunityMin: opportunity.incomePotentialMin,
        opportunityMax: opportunity.incomePotentialMax,
      })
    : "unspecified";

  return {
    budget: eligible ? 1 : 0,
    time: timeFit(
      mapped.timeHours,
      opportunity.minTimeHours,
      opportunityIdealTimeHours(opportunity),
    ),
    skill: equalityFit(opportunity.skills.includes(mapped.skill)),
    workStyle: equalityFit(
      workStyleMatches(mapped.workingStyle, opportunity.workingStyles),
    ),
    goal: goalFitScore(mapped.goal, opportunity.goals),
    risk: riskFit(mapped.riskTolerance, opportunity.riskRequirement),
    technology: techFit(mapped.techComfort, opportunity.techRequirement),
    income,
    incomeCompatible: relation === "overlaps",
  };
}

export function weightedScore(fits: DimensionFits, eligible: boolean): number {
  if (!eligible) {
    return 0;
  }

  return roundScore(
    fits.budget * SCORE_WEIGHTS.budget +
      fits.time * SCORE_WEIGHTS.time +
      fits.skill * SCORE_WEIGHTS.skill +
      fits.workStyle * SCORE_WEIGHTS.workStyle +
      fits.risk * SCORE_WEIGHTS.risk +
      fits.goal * SCORE_WEIGHTS.goal +
      fits.income * SCORE_WEIGHTS.income +
      fits.technology * SCORE_WEIGHTS.technology,
  );
}

export function buildExplanation(
  eligible: boolean,
  fits: DimensionFits,
  details?: {
    desiredIncomeScore: number;
    opportunityIncomeScore: number;
    timeHours: number;
    minTimeHours: number;
    budgetDollars: number;
    minBudgetDollars: number;
    incomeSentence?: string | null;
    assetSentence?: string | null;
    avoidanceSentence?: string | null;
    blockedAvoidances?: string[];
  },
): string {
  if (!eligible) {
    if (details?.blockedAvoidances && details.blockedAvoidances.length > 0) {
      return `Not eligible: you asked to avoid ${details.blockedAvoidances.join(", ")}.`;
    }
    return INELIGIBLE_EXPLANATION;
  }

  const incomeSentence =
    details && "incomeSentence" in details
      ? details.incomeSentence
      : !fits.incomeCompatible
        ? "The listed income range is below the extra income you said you wanted."
        : "The listed income range overlaps the extra income you said you wanted.";
  const timeLimiting =
    details !== undefined && details.timeHours < details.minTimeHours;
  const budgetWithin =
    details === undefined || details.budgetDollars >= details.minBudgetDollars;

  const parts = ["Eligible match."];
  if (incomeSentence) {
    parts.push(incomeSentence);
  }

  if (fits.skill === 1) {
    parts.push("Strong skill fit.");
  }
  if (fits.workStyle === 1) {
    parts.push("Work-style fit.");
  }
  if (fits.time === 1) {
    parts.push("Time fit.");
  } else if (timeLimiting) {
    parts.push("Time is a limiting factor.");
  }
  if (fits.technology === 1) {
    parts.push("Technology fit.");
  }
  if (fits.risk === 1) {
    parts.push("Risk fit.");
  }
  if (fits.goal === 1) {
    parts.push("Goal fit.");
  }
  if (budgetWithin) {
    parts.push("Budget is within your stated range.");
  }
  if (details?.assetSentence) {
    parts.push(details.assetSentence);
  }
  if (details?.avoidanceSentence) {
    parts.push(details.avoidanceSentence);
  }

  return parts.join(" ");
}

export function evaluateOpportunity(
  mapped: MappedAnswers,
  opportunity: Opportunity,
): OpportunityMatch {
  const blockedAvoidances = matchingAvoidances(
    mapped.avoidances,
    opportunity.blockedBy,
  );
  const penalised = matchingAvoidances(
    mapped.avoidances,
    opportunity.penalisedBy,
  );
  const eligible = passesHardConstraints(mapped, opportunity);
  const fits = scoreDimensionFits(mapped, opportunity);
  const boost = eligible
    ? assetBoost(mapped.assets, opportunity.assetKeywords)
    : 0;
  const penalty = eligible && penalised.length > 0 ? AVOIDANCE_PENALTY : 0;
  const specified = mapped.desiredIncomeLabel.trim().length > 0;
  const relation = specified
    ? incomeRelation({
        specified,
        userMin: mapped.desiredIncomeMin,
        userMax: mapped.desiredIncomeMax,
        opportunityMin: opportunity.incomePotentialMin,
        opportunityMax: opportunity.incomePotentialMax,
      })
    : "unspecified";

  return {
    opportunity,
    eligible,
    score: roundScore(
      Math.min(100, Math.max(0, weightedScore(fits, eligible) - penalty + boost)),
    ),
    rank: null,
    explanation: buildExplanation(eligible, fits, {
      desiredIncomeScore: mapped.desiredIncomeScore,
      opportunityIncomeScore: opportunityIncomeScore(opportunity),
      timeHours: mapped.timeHours,
      minTimeHours: opportunity.minTimeHours,
      budgetDollars: mapped.budgetDollars,
      minBudgetDollars: opportunity.minBudgetDollars,
      incomeSentence: incomeRelationSentence(relation),
      assetSentence:
        boost > 0
          ? "It lines up with something you said you already have."
          : null,
      avoidanceSentence:
        penalised.length > 0
          ? `You asked to avoid ${penalised.join(", ")}. This is ranked lower because of that.`
          : null,
      blockedAvoidances,
    }),
    fits,
  };
}

export function compareMatches(
  left: OpportunityMatch,
  right: OpportunityMatch,
): number {
  if (left.eligible !== right.eligible) {
    return left.eligible ? -1 : 1;
  }
  if (left.score !== right.score) {
    return right.score - left.score;
  }
  if (left.fits.skill !== right.fits.skill) {
    return right.fits.skill - left.fits.skill;
  }
  if (left.fits.goal !== right.fits.goal) {
    return right.fits.goal - left.fits.goal;
  }
  if (left.opportunity.minBudgetDollars !== right.opportunity.minBudgetDollars) {
    return left.opportunity.minBudgetDollars - right.opportunity.minBudgetDollars;
  }
  const byName = left.opportunity.name.localeCompare(right.opportunity.name);
  if (byName !== 0) {
    return byName;
  }
  return left.opportunity.id.localeCompare(right.opportunity.id);
}

export function rankMatches(matches: OpportunityMatch[]): OpportunityMatch[] {
  const ranked = matches.filter((match) => match.eligible).slice().sort(compareMatches);
  const rankById = new Map(
    ranked.map((match, index) => [match.opportunity.id, index + 1]),
  );

  return matches.map((match) => ({
    ...match,
    rank: match.eligible ? (rankById.get(match.opportunity.id) ?? null) : null,
  }));
}

export function selectTop3(matches: OpportunityMatch[]): OpportunityMatch[] {
  return rankMatches(matches)
    .filter(
      (match) => match.eligible && match.rank !== null && match.rank <= 3,
    )
    .sort((left, right) => (left.rank ?? 0) - (right.rank ?? 0));
}

export function matchOpportunities(
  mapped: MappedAnswers,
  catalog: readonly Opportunity[],
): OpportunityMatch[] {
  return rankMatches(
    catalog.map((opportunity) => evaluateOpportunity(mapped, opportunity)),
  );
}

export function matchAssessmentSafely(
  answers: AssessmentAnswers,
  catalog?: readonly Opportunity[],
): { ok: true; report: MatchReport } | { ok: false } {
  try {
    return {
      ok: true,
      report: catalog
        ? matchAssessment(answers, catalog)
        : matchAssessment(answers),
    };
  } catch {
    return { ok: false };
  }
}

export function matchAssessment(
  answers: AssessmentAnswers,
  catalog: readonly Opportunity[] = OPPORTUNITIES,
): MatchReport {
  const mapped = mapAssessmentAnswers(answers);
  const matches = matchOpportunities(mapped, catalog);
  const eligibleCount = matches.filter((match) => match.eligible).length;

  return {
    answers,
    mapped,
    evaluatedCount: matches.length,
    eligibleCount,
    ineligibleCount: matches.length - eligibleCount,
    matches,
    top3: selectTop3(matches),
  };
}

export function scoreWeightsTotal(): number {
  return (
    SCORE_WEIGHTS.budget +
    SCORE_WEIGHTS.time +
    SCORE_WEIGHTS.skill +
    SCORE_WEIGHTS.workStyle +
    SCORE_WEIGHTS.risk +
    SCORE_WEIGHTS.goal +
    SCORE_WEIGHTS.income +
    SCORE_WEIGHTS.technology
  );
}

export function answersForMatching(
  state: { step: string; answers: AssessmentAnswers } | null,
): AssessmentAnswers | null {
  if (!state || state.step !== "complete") {
    return null;
  }

  return state.answers;
}

export function buildMoneyMapInsight(
  firstName: string,
  rank1: OpportunityMatch,
): string {
  const name = firstName.trim() || "there";
  return `${name}, your strongest match is ${rank1.opportunity.name} with a fit score of ${rank1.score}. ${rank1.explanation}`;
}
