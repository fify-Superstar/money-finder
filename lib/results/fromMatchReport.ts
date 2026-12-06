import type { MatchReport, OpportunityMatch } from "../matching/types.ts";
import {
  avoidNotes,
  planWeek,
  situationSummary,
  startupNote,
  stepsFromActions,
} from "./planWeek.ts";
import type { MoneyMap, MoneyMapMatch, MoneyMapStep } from "./types.ts";

function asStep(label: string): MoneyMapStep {
  return { label };
}

function toMatch(
  match: OpportunityMatch,
  report: MatchReport,
): MoneyMapMatch | null {
  if (!match.eligible || match.rank === null) {
    return null;
  }

  const [m1, m2, m3] = match.opportunity.milestones;
  const steps =
    match.opportunity.planSteps && match.opportunity.planSteps.length > 0
      ? match.opportunity.planSteps
      : stepsFromActions(match.opportunity.actions);
  const planned = planWeek(
    steps,
    report.mapped.timeHours,
    report.mapped.budgetDollars,
    report.mapped.avoidances,
  );

  return {
    id: match.opportunity.id,
    rank: match.rank,
    name: match.opportunity.name,
    score: match.score,
    explanation: match.explanation,
    incomePotentialMin: match.opportunity.incomePotentialMin,
    incomePotentialMax: match.opportunity.incomePotentialMax,
    milestones: [asStep(m1), asStep(m2), asStep(m3)],
    actions: [
      asStep(planned.labels[0]),
      asStep(planned.labels[1]),
      asStep(planned.labels[2]),
    ],
    rateNote:
      match.opportunity.rateNote ??
      "Check current advertised rates in Australia before you set a price. This is not a forecast.",
    startupNote: startupNote(
      match.opportunity.startupCostMin,
      match.opportunity.startupCostMax,
    ),
    platformNote:
      match.opportunity.platformNote ??
      (match.opportunity.platforms && match.opportunity.platforms.length > 0
        ? match.opportunity.platforms.join(", ")
        : "Use a channel that operates in Australia, and read its current fees first."),
    avoidNotes: avoidNotes({
      avoidances: report.mapped.avoidances,
      penalisedBy: match.opportunity.penalisedBy,
      skipped: planned.skipped,
      watchOut: match.opportunity.watchOut,
    }),
  };
}

export function moneyMapFromMatchReport(
  report: MatchReport,
  insight: string,
): MoneyMap {
  return {
    firstName: report.answers.firstName.trim() || "there",
    insight,
    situation: situationSummary({
      firstName: report.answers.firstName,
      goal: report.answers.goal,
      timeLabel: report.answers.time,
      budgetLabel: report.answers.budget,
      assets: report.answers.assets,
      avoidances: report.answers.avoidances,
    }),
    matches: report.top3
      .map((match) => toMatch(match, report))
      .filter((match): match is MoneyMapMatch => match !== null)
      .slice(0, 3),
  };
}
