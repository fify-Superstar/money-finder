import type { AssessmentAnswers } from "../assessment/types.ts";

export type PlanStep = {
  label: string;
  hours: number;
  cost: number;
  /** Drop this step when the buyer selected any of these avoidances. */
  avoidIf?: readonly string[];
};

export type Opportunity = {
  id: string;
  name: string;
  minTimeHours: number;
  minBudgetDollars: number;
  riskRequirement: number;
  skills: string[];
  workingStyles: string[];
  techRequirement: number;
  goals: string[];
  incomePotentialMin: number;
  incomePotentialMax: number;
  milestones: [string, string, string];
  actions: [string, string, string];
  /**
   * Ideal hours/week. When omitted, matching falls back to the V9 table,
   * then to minTimeHours.
   */
  idealTimeHours?: number;
  /** Buyer avoidances that make this idea a bad recommendation. */
  blockedBy?: readonly string[];
  /** Buyer avoidances that keep the idea but cut its score. */
  penalisedBy?: readonly string[];
  /** Case-insensitive substrings matched against the assets answer. */
  assetKeywords?: readonly string[];
  /** Illustrative advertised rates. Not a forecast. */
  rateNote?: string;
  /** Where an Australian can actually start, and what it costs to use. */
  platformNote?: string;
  platforms?: readonly string[];
  startupCostMin?: number;
  startupCostMax?: number;
  /** Always-on caution, shown even when the buyer selected no avoidances. */
  watchOut?: string;
  /** Preferred week-one steps. Falls back to `actions` when omitted. */
  planSteps?: readonly PlanStep[];
};

export type MappedAnswers = {
  firstName: string;
  email: string;
  goal: string;
  timeLabel: string;
  timeHours: number;
  skill: string;
  budgetLabel: string;
  budgetDollars: number;
  workingStyle: string;
  techComfort: number;
  riskTolerance: number;
  desiredIncomeLabel: string;
  desiredIncomeMin: number;
  desiredIncomeMax: number;
  desiredIncomeScore: number;
  avoidances: string[];
  assets: string;
};

export type DimensionFits = {
  budget: number;
  time: number;
  skill: number;
  workStyle: number;
  risk: number;
  goal: number;
  technology: number;
  income: number;
  incomeCompatible: boolean;
};

export type OpportunityMatch = {
  opportunity: Opportunity;
  eligible: boolean;
  score: number;
  rank: number | null;
  explanation: string;
  fits: DimensionFits;
};

export type MatchReport = {
  answers: AssessmentAnswers;
  mapped: MappedAnswers;
  evaluatedCount: number;
  eligibleCount: number;
  ineligibleCount: number;
  matches: OpportunityMatch[];
  top3: OpportunityMatch[];
};

export const SCORE_WEIGHTS = {
  budget: 15,
  time: 15,
  skill: 15,
  workStyle: 10,
  risk: 10,
  goal: 10,
  income: 20,
  technology: 5,
} as const;

export const MISMATCH_FIT = 0.2;

export const INELIGIBLE_EXPLANATION =
  "Not eligible: one or more hard constraints are not met.";

export const CANONICAL_OPPORTUNITY_COUNT = 26;
