import assert from "node:assert/strict";
import test from "node:test";
import type { AssessmentAnswers } from "../assessment/types.ts";
import { exampleAnswersAreQuizOptions } from "../marketing/exampleMap.ts";
import { moneyMapFromMatchReport } from "../results/fromMatchReport.ts";
import { matchAssessment, matchAssessmentSafely } from "./match.ts";

const mia: AssessmentAnswers = {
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

const daniel: AssessmentAnswers = {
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

const priya: AssessmentAnswers = {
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

const josh: AssessmentAnswers = {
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

function names(answers: AssessmentAnswers): string[] {
  return matchAssessment(answers).top3.map((match) => match.opportunity.name);
}

function weekText(answers: AssessmentAnswers): string {
  const report = matchAssessment(answers);
  const map = moneyMapFromMatchReport(report, "insight");
  return JSON.stringify(map);
}

test("homepage example is a quiz the product can collect", () => {
  assert.equal(exampleAnswersAreQuizOptions(), true);
});

test("a broken stored answer does not throw", () => {
  const broken = { ...mia, time: "not-a-real-band" };
  const result = matchAssessmentSafely(broken);
  assert.equal(result.ok, false);
});

test("Mia’s week does not tell her to cold pitch or get on camera", () => {
  const text = weekText(mia);
  assert.equal(text.includes("Cold-email"), false);
  assert.equal(text.includes("cold pitch"), false);
  assert.equal(text.includes("VIPKid"), false);
  assert.match(text, /Melbourne/);
  assert.equal(names(mia).includes("YouTube Channel"), false);
});

test("Priya’s first match is tutoring without VIPKid or a webcam step", () => {
  assert.equal(names(priya)[0], "Online Tutoring");
  const text = weekText(priya);
  assert.equal(text.includes("VIPKid"), false);
  assert.equal(text.includes("webcam"), false);
  assert.match(text, /Adelaide/);
  assert.match(text, /primary teacher/i);
});

test("Josh’s first match uses the trade he already has", () => {
  assert.equal(names(josh)[0], "Licensed trade call-outs");
  const text = weekText(josh);
  assert.equal(text.includes("Rover"), false);
  assert.equal(text.includes("Post on IG"), false);
  assert.match(text, /electrician/);
  assert.match(text, /hipages/);
});

test("Daniel is not sent to print-on-demand ahead of his technology skill", () => {
  const top = names(daniel);
  assert.equal(top.includes("Print on Demand"), false);
  assert.ok(
    top[0] === "Web Development" || top[0] === "IT Support",
    top.join(", "),
  );
  const text = weekText(daniel);
  assert.match(text, /HTML|spreadsheet|Notion/i);
});

test("blank income does not zero the income weight", () => {
  const withIncome = matchAssessment(mia);
  const blank = matchAssessment({ ...mia, desiredIncome: "" });
  const named = withIncome.top3[0]?.opportunity.name;
  const blankMatch = blank.matches.find(
    (match) => match.opportunity.name === named,
  );
  const stated = withIncome.matches.find(
    (match) => match.opportunity.name === named,
  );
  assert.ok(blankMatch && stated);
  assert.equal(blankMatch.fits.income, 1);
  assert.equal(blankMatch.explanation.includes("in line"), false);
  assert.ok(blankMatch.score + 1 >= stated.score - 20);
});

test("assets raise the trade idea when the words match", () => {
  const withAssets = matchAssessment(josh).matches.find(
    (match) => match.opportunity.name === "Licensed trade call-outs",
  );
  const without = matchAssessment({ ...josh, assets: "" }).matches.find(
    (match) => match.opportunity.name === "Licensed trade call-outs",
  );
  assert.ok(withAssets && without && withAssets.eligible && without.eligible);
  assert.ok(withAssets.score > without.score);
  assert.match(withAssets.explanation, /already have/);
});
