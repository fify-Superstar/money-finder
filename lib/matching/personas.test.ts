import assert from "node:assert/strict";
import test from "node:test";
import type { AssessmentAnswers } from "../assessment/types.ts";
import { exampleAnswersAreQuizOptions } from "../marketing/exampleMap.ts";
import { sideIncomePersonas } from "../marketing/sideIncomePersonas.ts";
import { moneyMapFromMatchReport } from "../results/fromMatchReport.ts";
import { matchAssessment, matchAssessmentSafely } from "./match.ts";

function answersFor(slug: (typeof sideIncomePersonas)[number]["slug"]) {
  const persona = sideIncomePersonas.find((item) => item.slug === slug);
  if (!persona) {
    throw new Error(`Missing side-income persona ${slug}`);
  }
  return persona.answers;
}

const mia = answersFor("students");
const daniel = answersFor("office-workers");
const priya = answersFor("parents");
const josh = answersFor("tradies");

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
