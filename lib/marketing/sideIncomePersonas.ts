import {
  AVOIDANCE_OPTIONS,
  BUDGET_OPTIONS,
  GOAL_OPTIONS,
  INCOME_OPTIONS,
  SKILL_OPTIONS,
  TIME_OPTIONS,
  WORKING_STYLE_OPTIONS,
} from "../assessment/engine.ts";
import type { AssessmentAnswers } from "../assessment/types.ts";
import { buildMoneyMapInsight, matchAssessment } from "../matching/match.ts";
import { moneyMapFromMatchReport } from "../results/fromMatchReport.ts";
import type { MoneyMap } from "../results/types.ts";

/**
 * Fictional people used on the public side-income pages.
 * `map` is produced by the same matcher as a paid Money Map, when this
 * module loads (build time for the static pages). Do not hand-write scores.
 */

export type SideIncomeSlug =
  | "students"
  | "parents"
  | "office-workers"
  | "tradies";

export type SideIncomePath = `/side-income/${SideIncomeSlug}`;

export type LabelledLine = {
  label: string;
  detail: string;
};

export type SideIncomePersona = {
  slug: SideIncomeSlug;
  path: SideIncomePath;
  audienceLabel: string;
  name: string;
  metaTitle: string;
  metaDescription: string;
  imageAlt: string;
  headline: string;
  lede: string;
  cardBlurb: string;
  story: readonly string[];
  answers: AssessmentAnswers;
  evaluatedCount: number;
  eligibleCount: number;
  map: MoneyMap;
};

type PersonaSeed = Omit<
  SideIncomePersona,
  "path" | "evaluatedCount" | "eligibleCount" | "map"
>;

export function moneyMapForAnswers(answers: AssessmentAnswers): MoneyMap {
  const report = matchAssessment(answers);
  const rank1 = report.top3[0];
  const name = answers.firstName.trim() || "there";
  const insight = rank1
    ? buildMoneyMapInsight(answers.firstName, rank1)
    : `${name}, none of the listed ideas fit these sample answers.`;
  return moneyMapFromMatchReport(report, insight);
}

function withEngine(seed: PersonaSeed): SideIncomePersona {
  const report = matchAssessment(seed.answers);
  return {
    ...seed,
    path: `/side-income/${seed.slug}`,
    evaluatedCount: report.evaluatedCount,
    eligibleCount: report.eligibleCount,
    map: moneyMapForAnswers(seed.answers),
  };
}

const students: AssessmentAnswers = {
  firstName: "Mia",
  email: "mia.student@example.test",
  goal: "Build a savings buffer/emergency fund",
  time: "Under 5 hours",
  skill: "Writing and Content Creation",
  budget: "0 dollars",
  workingStyle: "I prefer a mix of both",
  techComfort: 4,
  assets:
    "Uni student in Melbourne. Laptop only. No car. Centrelink youth allowance. Can work after class but not late nights.",
  riskTolerance: 1,
  avoidances: [
    "Cold calling or hard selling",
    "Being on camera",
    "High upfront costs",
    "Working evenings or weekends",
    "A long unpaid learning period",
  ],
  desiredIncome: "Under $500",
};

const parents: AssessmentAnswers = {
  firstName: "Priya",
  email: "priya.parent@example.test",
  goal: "Generate secondary side income",
  time: "5–10 hours",
  skill: "Teaching and Coaching",
  budget: "100 - 500 dollars",
  workingStyle: "I prefer interacting with people (in person or online)",
  techComfort: 2,
  assets:
    "Stay-at-home parent in Adelaide. Former primary teacher. Two kids at school 9–3. No car on weekdays. Quiet house and a laptop.",
  riskTolerance: 1,
  avoidances: [
    "Working evenings or weekends",
    "Physically demanding work",
    "Unpredictable income",
    "Being on camera",
    "High upfront costs",
  ],
  desiredIncome: "$500–$1,000",
};

const officeWorkers: AssessmentAnswers = {
  firstName: "Daniel",
  email: "daniel.office@example.test",
  goal: "Generate secondary side income",
  time: "5–10 hours",
  skill: "Technology and Digital",
  budget: "100 - 500 dollars",
  workingStyle: "I prefer working independently",
  techComfort: 5,
  assets:
    "Mid-career project coordinator in Sydney. Confident with spreadsheets, Notion and basic HTML. Evenings after 8pm and Sunday mornings.",
  riskTolerance: 2,
  avoidances: [
    "Cold calling or hard selling",
    "Being on camera",
    "Physically demanding work",
    "Managing other people",
  ],
  desiredIncome: "$1,000–$2,000",
};

const tradies: AssessmentAnswers = {
  firstName: "Josh",
  email: "josh.tradie@example.test",
  goal: "Build a business",
  time: "10–20 hours",
  skill: "Practical / Hands-on Skills",
  budget: "500 - 2000 dollars",
  workingStyle: "I prefer interacting with people (in person or online)",
  techComfort: 2,
  assets:
    "Licensed electrician in Brisbane. Own van, tools and ABN. Wants weekend call-out work, not a new career.",
  riskTolerance: 3,
  avoidances: [
    "Cold calling or hard selling",
    "Being on camera",
    "Creating social media content",
    "A long unpaid learning period",
    "Public speaking",
  ],
  desiredIncome: "$2,000–$5,000",
};

export const sideIncomePersonas: readonly SideIncomePersona[] = [
  withEngine({
    slug: "students",
    audienceLabel: "Students",
    name: "Mia",
    metaTitle: "Side income for Australian students — Money Finder",
    metaDescription:
      "A fictional Melbourne student's A$47 Money Map: under 5 hours, no startup money, and things to avoid. Ranked fits, not a promise of income.",
    imageAlt:
      "Fictional student example from Money Finder. Ranked fits, not a promise of income.",
    headline: "Side income that fits around uni.",
    lede: "Uni already takes the week. A side income only helps if it fits in the gaps.",
    cardBlurb:
      "A fictional uni student with under five hours and nothing to spend up front.",
    story: [
      "Mia is a fictional uni student in Melbourne. She is not a customer. She writes a bit already, she has a laptop, and she does not have a car or money set aside.",
      "Study comes first. Anything on the side has to fit in a few hours, after class but not late at night, and it cannot depend on selling, a camera, or paying a lot up front.",
    ],
    answers: students,
  }),
  withEngine({
    slug: "parents",
    audienceLabel: "Parents",
    name: "Priya",
    metaTitle: "Side income for Australian parents — Money Finder",
    metaDescription:
      "A fictional Adelaide parent's A$47 Money Map for school hours, a teaching skill, and a small budget. Ranked fits, not a promise of income.",
    imageAlt:
      "Fictional parent example from Money Finder. Ranked fits, not a promise of income.",
    headline: "Side income that fits school hours.",
    lede: "Once the school run is done, the day belongs to the kids. The gap is the school day itself.",
    cardBlurb:
      "A fictional parent whose spare hours have to sit inside the school day.",
    story: [
      "Priya is a fictional parent in Adelaide. She is not a customer. She used to teach primary school, the kids are at school from 9 to 3, and she does not have the car on weekdays.",
      "The hours she can give sit inside that school day, about 5 to 10 hours a week. She wants to work with people, from a quiet house, without evenings, weekends, physical work, a camera, or a big spend to get started.",
    ],
    answers: parents,
  }),
  withEngine({
    slug: "office-workers",
    audienceLabel: "Office workers",
    name: "Daniel",
    metaTitle: "Side income for Australian office workers — Money Finder",
    metaDescription:
      "A fictional Sydney office worker's A$47 Money Map for evenings, a modest budget, and digital skills. Ranked fits, not a promise of income.",
    imageAlt:
      "Fictional office worker example from Money Finder. Ranked fits, not a promise of income.",
    headline: "Side income after the day job.",
    lede: "The salary covers the week. A side income has to live in what is left over.",
    cardBlurb:
      "A fictional office worker with evenings, a desk, and skills from the day job.",
    story: [
      "Daniel is a fictional project coordinator in Sydney. He is not a customer. The day job has his daylight. He is handy with spreadsheets, Notion and basic HTML, and he would rather work on his own.",
      "What he can offer is 5 to 10 hours a week, mostly after 8pm and on Sunday mornings, and a few hundred dollars to get started. Cold calling, a camera, physical work and managing other people are out.",
    ],
    answers: officeWorkers,
  }),
  withEngine({
    slug: "tradies",
    audienceLabel: "Tradies",
    name: "Josh",
    metaTitle: "Side income for Australian tradies — Money Finder",
    metaDescription:
      "A fictional Brisbane electrician's A$47 Money Map, using the trade, van and tools they already have. Ranked fits, not a promise of income.",
    imageAlt:
      "Fictional tradie example from Money Finder. Ranked fits, not a promise of income.",
    headline: "Extra work that uses your trade.",
    lede: "The trade, the van and the tools are already there. Extra work should use them.",
    cardBlurb:
      "A fictional electrician who already has the licence, van and tools.",
    story: [
      "Josh is a fictional licensed electrician in Brisbane. He is not a customer. He already has the licence, a van, tools and an ABN, and he wants extra call-outs in that trade rather than a new career.",
      "He can put 10 to 20 hours a week toward it, and he can spend A$500 to A$2,000 to get set up. He does not want to cold call, go on camera, make social content, speak in public, or sit through a long unpaid course.",
    ],
    answers: tradies,
  }),
];

export function sideIncomePersonaBySlug(
  slug: string,
): SideIncomePersona | undefined {
  return sideIncomePersonas.find((persona) => persona.slug === slug);
}

export function personaAnswersAreQuizOptions(
  answers: AssessmentAnswers,
): boolean {
  const tech = answers.techComfort;
  const risk = answers.riskTolerance;
  return (
    (GOAL_OPTIONS as readonly string[]).includes(answers.goal) &&
    (TIME_OPTIONS as readonly string[]).includes(answers.time) &&
    (SKILL_OPTIONS as readonly string[]).includes(answers.skill) &&
    (BUDGET_OPTIONS as readonly string[]).includes(answers.budget) &&
    (WORKING_STYLE_OPTIONS as readonly string[]).includes(
      answers.workingStyle,
    ) &&
    typeof tech === "number" &&
    tech >= 1 &&
    tech <= 5 &&
    typeof risk === "number" &&
    risk >= 1 &&
    risk <= 5 &&
    answers.avoidances.every((item) =>
      (AVOIDANCE_OPTIONS as readonly string[]).includes(item),
    ) &&
    (answers.desiredIncome === "" ||
      (INCOME_OPTIONS as readonly string[]).includes(answers.desiredIncome))
  );
}

function timeChip(time: string): string {
  switch (time) {
    case "Under 5 hours":
      return "Under 5 hrs/week";
    case "5–10 hours":
      return "5–10 hrs/week";
    case "10–20 hours":
      return "10–20 hrs/week";
    case "20+ hours":
      return "20+ hrs/week";
    default:
      return time;
  }
}

function budgetChip(budget: string): string {
  switch (budget) {
    case "0 dollars":
      return "A$0 to start";
    case "100 - 500 dollars":
      return "A$100–$500 to start";
    case "500 - 2000 dollars":
      return "A$500–$2,000 to start";
    case "2000+ dollars":
      return "A$2,000+ to start";
    default:
      return budget;
  }
}

function skillChip(skill: string): string {
  switch (skill) {
    case "Writing and Content Creation":
      return "Writing";
    case "Teaching and Coaching":
      return "Teaching";
    case "Technology and Digital":
      return "Technology";
    case "Practical / Hands-on Skills":
      return "Hands-on skills";
    default:
      return skill;
  }
}

function avoidChip(avoidances: readonly string[]): string {
  if (avoidances.length === 0) return "Nothing ruled out";
  if (avoidances.length === 1) return `Rules out ${avoidances[0].toLowerCase()}`;
  return `Rules out ${avoidances.length} things`;
}

export function heroChips(answers: AssessmentAnswers): readonly string[] {
  return [
    timeChip(answers.time),
    budgetChip(answers.budget),
    skillChip(answers.skill),
    avoidChip(answers.avoidances),
  ];
}

function timeDetail(time: string): string {
  if (time === "Under 5 hours") {
    return "Under 5 hours a week. The quiz band is “Under 5 hours”.";
  }
  if (time === "20+ hours") {
    return "20 or more hours a week. The quiz band is “20+ hours”.";
  }
  if ((TIME_OPTIONS as readonly string[]).includes(time)) {
    return `${time} a week. The quiz band is “${time}”.`;
  }
  return time;
}

function budgetDetail(budget: string): string {
  const gloss: Record<string, string> = {
    "0 dollars": "Nothing to put in up front.",
    "100 - 500 dollars": "A$100 to A$500 to get started.",
    "500 - 2000 dollars": "A$500 to A$2,000 to get started.",
    "2000+ dollars": "More than A$2,000 to get started.",
  };
  const line = gloss[budget] ?? budget;
  return `${line} The quiz answer is “${budget}”.`;
}

function styleDetail(style: string): string {
  switch (style) {
    case "I prefer a mix of both":
      return "A mix of time with people and time on their own.";
    case "I prefer working independently":
      return "Prefers to work on their own.";
    case "I prefer interacting with people (in person or online)":
      return "Prefers working with people, in person or online.";
    default:
      return style;
  }
}

function scaleDetail(
  value: number | null,
  low: string,
  high: string,
): string {
  if (value === null) return "Not answered.";
  return `${value} out of 5. The scale runs from “${low}” to “${high}”.`;
}

/** Plain-language constraints. Exact quiz wording is in `quizAnswerLines`. */
export function warmConstraints(
  answers: AssessmentAnswers,
): readonly LabelledLine[] {
  return [
    { label: "Time", detail: timeDetail(answers.time) },
    { label: "Budget", detail: budgetDetail(answers.budget) },
    { label: "Skills", detail: answers.skill },
    { label: "How they like to work", detail: styleDetail(answers.workingStyle) },
    {
      label: "Tech comfort",
      detail: scaleDetail(
        answers.techComfort,
        "Not comfortable",
        "Very comfortable",
      ),
    },
    {
      label: "Risk",
      detail: scaleDetail(
        answers.riskTolerance,
        "Very cautious",
        "Comfortable with risk",
      ),
    },
    {
      label: "Would rather avoid",
      detail:
        answers.avoidances.length > 0
          ? answers.avoidances.join(", ")
          : "Nothing selected.",
    },
    { label: "Goal", detail: answers.goal },
    {
      label: "Extra income they'd like",
      detail: answers.desiredIncome
        ? `${answers.desiredIncome} a month. This is an optional quiz answer, used for fit. It is not a promise of income.`
        : "Left blank. A blank answer is not a promise of income either.",
    },
  ];
}

/** Word-for-word quiz inputs, without the email address. */
export function quizAnswerLines(
  answers: AssessmentAnswers,
): readonly LabelledLine[] {
  return [
    { label: "Goal", detail: answers.goal },
    { label: "Hours per week", detail: answers.time },
    { label: "Skills", detail: answers.skill },
    { label: "Starting budget", detail: answers.budget },
    { label: "Working style", detail: answers.workingStyle },
    {
      label: "Tech comfort (1–5)",
      detail: answers.techComfort === null ? "Not answered" : String(answers.techComfort),
    },
    { label: "What they already have", detail: answers.assets },
    {
      label: "Risk (1–5)",
      detail:
        answers.riskTolerance === null ? "Not answered" : String(answers.riskTolerance),
    },
    {
      label: "Would rather avoid",
      detail:
        answers.avoidances.length > 0
          ? answers.avoidances.join("; ")
          : "Nothing selected",
    },
    {
      label: "Extra income they'd like (optional)",
      detail: answers.desiredIncome || "Left blank",
    },
  ];
}
