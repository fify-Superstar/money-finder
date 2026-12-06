import { emptyAnswers } from "../assessment/engine.ts";
import type { AssessmentAnswers } from "../assessment/types.ts";
import { matchAssessment } from "../matching/match.ts";
import type { Opportunity, OpportunityMatch } from "../matching/types.ts";
import type { PreviewAnswers } from "./questions.ts";

/**
 * Cautious end of the paid 1–5 risk scale.
 * Ideas that require a higher risk setting are left out.
 * Every idea that remains has the same risk fit, so risk does not reorder them.
 */
export const PREVIEW_RISK_TOLERANCE = 1;

/**
 * High end of the paid technology scale.
 * Technology then neither removes an idea nor changes its rank.
 */
export const PREVIEW_TECH_COMFORT = 5;

/** Not one of the paid working-style options, so every idea gets the same style penalty. */
export const PREVIEW_WORKING_STYLE = "Not asked in the free preview";

export type PreviewIdea = {
  rank: number;
  name: string;
  why: string;
};

const GOAL_PHRASES: Record<string, string> = {
  "Replace my full-time salary": "replacing your full-time salary",
  "Generate secondary side income": "generating secondary side income",
  "Build a savings buffer/emergency fund": "building a savings buffer",
  "Pay down debt": "paying down debt",
  "Build a business": "building a business",
  "Create more financial freedom": "creating more financial freedom",
};

export function previewAnswersToAssessment(
  answers: PreviewAnswers,
): AssessmentAnswers {
  return {
    ...emptyAnswers(),
    goal: answers.goal,
    time: answers.time,
    skill: answers.skill,
    budget: answers.budget,
    workingStyle: PREVIEW_WORKING_STYLE,
    techComfort: PREVIEW_TECH_COMFORT,
    riskTolerance: PREVIEW_RISK_TOLERANCE,
    desiredIncome: "",
  };
}

export function previewWhy(
  match: OpportunityMatch,
  answers: PreviewAnswers,
): string {
  const base =
    match.fits.time < 1
      ? "It clears the minimum time for this idea, though your hours are below its ideal, and it fits the starting budget you chose"
      : "It fits the time and starting budget you chose";

  const extras: string[] = [];
  if (match.fits.skill === 1) {
    extras.push(`lines up with ${answers.skill.toLowerCase()}`);
  }
  if (match.fits.goal === 1) {
    const phrase = GOAL_PHRASES[answers.goal];
    if (phrase) {
      extras.push(`matches your goal of ${phrase}`);
    }
  }

  if (extras.length === 0) {
    return `${base}.`;
  }
  if (extras.length === 1) {
    return `${base}, and it ${extras[0]}.`;
  }
  return `${base}. It ${extras[0]}, and it ${extras[1]}.`;
}

export function previewIdeas(
  answers: PreviewAnswers,
  catalog?: readonly Opportunity[],
): PreviewIdea[] {
  const report = matchAssessment(
    previewAnswersToAssessment(answers),
    catalog,
  );
  return report.top3.map((match) => ({
    rank: match.rank ?? 0,
    name: match.opportunity.name,
    why: previewWhy(match, answers),
  }));
}

export function previewTeaser(
  answers: PreviewAnswers,
  catalog?: readonly Opportunity[],
): PreviewIdea | null {
  return previewIdeas(answers, catalog)[0] ?? null;
}
