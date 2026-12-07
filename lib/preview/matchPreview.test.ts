import assert from "node:assert/strict";
import test from "node:test";
import { matchAssessment } from "../matching/match.ts";
import type { Opportunity } from "../matching/types.ts";
import {
  previewAnswersToAssessment,
  previewIdeas,
  previewTeaser,
  previewWhy,
  PREVIEW_RISK_TOLERANCE,
} from "./matchPreview.ts";
import type { PreviewAnswers } from "./questions.ts";

const writingSideIncome: PreviewAnswers = {
  goal: "Generate secondary side income",
  time: "5–10 hours",
  skill: "Writing and Content Creation",
  budget: "0 dollars",
};

test("preview Top 3 matches the paid engine with the preview defaults", () => {
  const ideas = previewIdeas(writingSideIncome);
  const report = matchAssessment(previewAnswersToAssessment(writingSideIncome));

  assert.equal(ideas.length, report.top3.length);
  assert.deepEqual(
    ideas.map((idea) => idea.name),
    report.top3.map((match) => match.opportunity.name),
  );
  assert.equal(report.mapped.riskTolerance, PREVIEW_RISK_TOLERANCE);
  assert.equal(report.mapped.desiredIncomeScore, 0);
  assert.ok(ideas[0]);
  assert.equal(ideas[0].why.includes("guarantee"), false);
  assert.equal(ideas[0].why.toLowerCase().includes("income potential"), false);
  assert.match(ideas[0].why, /writing and content creation/i);
  assert.match(ideas[0].why, /secondary side income/i);
});

test("preview teaser is only the rank 1 idea", () => {
  const ideas = previewIdeas(writingSideIncome);
  const teaser = previewTeaser(writingSideIncome);
  assert.ok(teaser);
  assert.equal(teaser.name, ideas[0]?.name);
  assert.equal(teaser.rank, 1);
});

test("a cautious preview leaves out ideas that require more risk", () => {
  const ideas = previewIdeas({
    goal: "Replace my full-time salary",
    time: "20+ hours",
    skill: "Sales and Communication",
    budget: "2000+ dollars",
  });
  assert.equal(
    ideas.some((idea) => idea.name === "Dropshipping"),
    false,
  );
});

test("no eligible idea returns an empty preview", () => {
  const impossible: Opportunity = {
    id: "test-only",
    name: "Needs more than the preview can clear",
    minTimeHours: 80,
    minBudgetDollars: 9000,
    riskRequirement: 5,
    skills: ["Writing and Content Creation"],
    workingStyles: ["I prefer working alone remotely"],
    techRequirement: 1,
    goals: ["Generate a secondary side income"],
    incomePotentialMin: 100,
    incomePotentialMax: 200,
    milestones: ["One", "Two", "Three"],
    actions: ["One", "Two", "Three"],
  };

  assert.deepEqual(previewIdeas(writingSideIncome, [impossible]), []);
  assert.equal(previewTeaser(writingSideIncome, [impossible]), null);
});

test("why sentence does not claim a skill or goal the engine did not match", () => {
  const answers: PreviewAnswers = {
    goal: "Other",
    time: "Under 5 hours",
    skill: "Other",
    budget: "0 dollars",
  };
  const teaser = previewTeaser(answers);
  assert.ok(teaser);
  assert.equal(/other/i.test(teaser.why), false);
  assert.match(teaser.why, /time/i);
  assert.match(teaser.why, /budget/i);
});

test("partial time fit is described without calling the hours ideal", () => {
  const answers: PreviewAnswers = {
    ...writingSideIncome,
    time: "Under 5 hours",
  };
  const teaser = previewTeaser(answers);
  assert.ok(teaser);
  const report = matchAssessment(previewAnswersToAssessment(answers));
  const rank1 = report.top3[0];
  assert.ok(rank1);
  if (rank1.fits.time < 1) {
    assert.match(teaser.why, /below its ideal/);
  }
  assert.equal(previewWhy(rank1, answers), teaser.why);
});
