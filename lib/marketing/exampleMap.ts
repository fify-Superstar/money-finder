import {
  BUDGET_OPTIONS,
  GOAL_OPTIONS,
  SKILL_OPTIONS,
  TIME_OPTIONS,
  WORKING_STYLE_OPTIONS,
} from "../assessment/engine.ts";
import type { AssessmentAnswers } from "../assessment/types.ts";
import { buildMoneyMapInsight, matchAssessment } from "../matching/match.ts";
import { moneyMapFromMatchReport } from "../results/fromMatchReport.ts";

/**
 * Fictional inputs a real quiz can collect. Evaluated by the same engine
 * as a paid assessment. Working style is one of the three quiz options.
 */
export const exampleAnswers: AssessmentAnswers = {
  firstName: "Alex",
  email: "",
  goal: "Generate secondary side income",
  time: "Under 5 hours",
  skill: "Writing and Content Creation",
  budget: "100 - 500 dollars",
  workingStyle: "I prefer a mix of both",
  techComfort: 3,
  assets:
    "Writes short pieces for a university newsletter. Has a laptop. Lives in Australia.",
  riskTolerance: 2,
  avoidances: ["Cold calling or hard selling", "Being on camera"],
  desiredIncome: "$500–$1,000",
};

export const exampleReport = matchAssessment(exampleAnswers);
export const exampleMatches = exampleReport.top3;

const exampleRank1 = exampleMatches[0];

export const exampleMap = moneyMapFromMatchReport(
  exampleReport,
  exampleRank1
    ? buildMoneyMapInsight(exampleAnswers.firstName, exampleRank1)
    : "Alex, none of the listed ideas fit these sample answers.",
);

export function exampleAnswersAreQuizOptions(): boolean {
  return (
    (GOAL_OPTIONS as readonly string[]).includes(exampleAnswers.goal) &&
    (TIME_OPTIONS as readonly string[]).includes(exampleAnswers.time) &&
    (SKILL_OPTIONS as readonly string[]).includes(exampleAnswers.skill) &&
    (BUDGET_OPTIONS as readonly string[]).includes(exampleAnswers.budget) &&
    (WORKING_STYLE_OPTIONS as readonly string[]).includes(
      exampleAnswers.workingStyle,
    )
  );
}
