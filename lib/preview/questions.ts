import {
  BUDGET_OPTIONS,
  GOAL_OPTIONS,
  SKILL_OPTIONS,
  TIME_OPTIONS,
} from "../assessment/engine.ts";

/**
 * Four paid-assessment questions, same prompts and option strings.
 * Time and budget are hard constraints. Skill and goal are the next
 * strongest labelled fits. Risk, working style, technology and income
 * stay out of the preview so this stays short.
 */
export const PREVIEW_QUESTIONS = [
  {
    field: "goal",
    prompt: "What is your primary financial goal for the next 6 months?",
    options: GOAL_OPTIONS,
  },
  {
    field: "time",
    prompt:
      "How many hours per week can you realistically dedicate to a new income stream?",
    options: TIME_OPTIONS,
  },
  {
    field: "skill",
    prompt: "Which best describes your current skill set?",
    options: SKILL_OPTIONS,
  },
  {
    field: "budget",
    prompt:
      "What initial budget could realistically be put toward starting an income stream?",
    options: BUDGET_OPTIONS,
  },
] as const;

export type PreviewField = (typeof PREVIEW_QUESTIONS)[number]["field"];

export type PreviewAnswers = {
  goal: string;
  time: string;
  skill: string;
  budget: string;
};

function isListed(options: readonly string[], value: unknown): value is string {
  return typeof value === "string" && options.some((option) => option === value);
}

export function parsePreviewAnswers(value: unknown): PreviewAnswers | null {
  if (typeof value !== "object" || value === null) {
    return null;
  }

  const record = value as Record<string, unknown>;
  if (
    !isListed(GOAL_OPTIONS, record.goal) ||
    !isListed(TIME_OPTIONS, record.time) ||
    !isListed(SKILL_OPTIONS, record.skill) ||
    !isListed(BUDGET_OPTIONS, record.budget)
  ) {
    return null;
  }

  return {
    goal: record.goal,
    time: record.time,
    skill: record.skill,
    budget: record.budget,
  };
}
