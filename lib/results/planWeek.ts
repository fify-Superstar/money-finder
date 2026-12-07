import type { PlanStep } from "../matching/types.ts";

export function planWeek(
  steps: readonly PlanStep[],
  hours: number,
  budget: number,
  avoidances: readonly string[],
): { labels: [string, string, string]; skipped: string[] } {
  const skipped: string[] = [];
  const chosen: string[] = [];
  let hoursLeft = Math.max(hours, 0);
  let budgetLeft = Math.max(budget, 0);
  const ordered = [
    ...steps.filter((step) => !step.avoidIf?.length),
    ...steps.filter((step) => step.avoidIf?.length),
  ];

  for (const step of ordered) {
    const avoided = step.avoidIf?.some((item) => avoidances.includes(item));
    if (avoided) {
      skipped.push(step.label);
      continue;
    }
    if (step.cost > budgetLeft) {
      skipped.push(step.label);
      continue;
    }
    if (chosen.length > 0 && step.hours > hoursLeft) {
      skipped.push(step.label);
      continue;
    }
    const label =
      chosen.length === 0 && step.hours > hoursLeft
        ? `In the ${hours} hours you named: ${step.label}`
        : step.label;
    chosen.push(label);
    hoursLeft -= step.hours;
    budgetLeft -= step.cost;
    if (chosen.length === 3) break;
  }

  if (chosen.length === 0) {
    chosen.push(
      "Use the hours you named to read the current costs, then stop. Do not buy anything yet.",
    );
  }
  while (chosen.length < 3) {
    chosen.push(
      "When your hours for the week are used, write down what you finished and anything you will not pay for.",
    );
  }

  return {
    labels: [chosen[0]!, chosen[1]!, chosen[2]!],
    skipped,
  };
}

export function stepsFromActions(
  actions: readonly [string, string, string],
): PlanStep[] {
  return actions.map((label) => ({ label, hours: 1, cost: 0 }));
}

export function startupNote(min: number | undefined, max: number | undefined): string {
  if (min === undefined || max === undefined) {
    return "Check the current startup cost before you pay for anything. Do not spend more than the budget you named.";
  }
  const money = new Intl.NumberFormat("en-AU", {
    style: "currency",
    currency: "AUD",
    maximumFractionDigits: 0,
  });
  if (max <= 0) {
    return "You can take the first step without a startup purchase if you already have the tools. Do not spend more than the budget you named.";
  }
  if (min <= 0) {
    return `Startup can be ${money.format(0)} if you use what you already have, or about ${money.format(max)} for the optional setup named here. Do not spend more than the budget you named.`;
  }
  return `A typical startup cost is about ${money.format(min)}–${money.format(max)}. Do not spend more than the budget you named. This is a cost, not income.`;
}

export function avoidNotes(input: {
  avoidances: readonly string[];
  penalisedBy: readonly string[] | undefined;
  skipped: readonly string[];
  watchOut?: string;
}): string[] {
  const notes: string[] = [];
  const penalised = (input.penalisedBy ?? []).filter((item) =>
    input.avoidances.includes(item),
  );
  if (penalised.length > 0) {
    notes.push(
      `You asked to avoid ${penalised.join(", ")}. This idea still carries some of that, so it is ranked lower. Do not take a version that forces it.`,
    );
  }
  if (input.skipped.length > 0) {
    notes.push(
      input.skipped.length === 1
        ? "One step was left out because it conflicted with what you asked to avoid, or it cost more than the budget you named."
        : `${input.skipped.length} steps were left out because they conflicted with what you asked to avoid, or they cost more than the budget you named.`,
    );
  }
  const respected = input.avoidances.filter((item) => !penalised.includes(item));
  if (respected.length > 0) {
    notes.push(
      `You asked to avoid ${respected.join(", ")}. These steps do not ask you to do that. Skip any version that would.`,
    );
  }
  if (input.watchOut) {
    notes.push(input.watchOut);
  }
  return notes;
}

export function situationSummary(input: {
  firstName: string;
  goal: string;
  timeLabel: string;
  budgetLabel: string;
  assets: string;
  avoidances: readonly string[];
}): string {
  const name = input.firstName.trim() || "there";
  const parts = [
    `${name}, you said your goal is “${input.goal}”, with ${input.timeLabel.toLowerCase()} a week and a starting budget of “${input.budgetLabel}”.`,
  ];
  const assets = input.assets.trim();
  if (assets) {
    const quoted = assets.length > 280 ? `${assets.slice(0, 277)}...` : assets;
    parts.push(`You also wrote: “${quoted}”.`);
  } else {
    parts.push("You did not describe existing assets or experience.");
  }
  if (input.avoidances.length > 0) {
    parts.push(`You asked to avoid: ${input.avoidances.join("; ")}.`);
  }
  parts.push(
    "Dollar figures below are illustrations of advertised rates and costs in Australia, before tax. They are not a promise of income.",
  );
  return parts.join(" ");
}
