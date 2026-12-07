import assert from "node:assert/strict";
import test from "node:test";
import type { AssessmentAnswers } from "../../assessment/types.ts";
import { sideIncomePersonas } from "../../marketing/sideIncomePersonas.ts";
import { OPPORTUNITIES } from "../../matching/catalog.ts";
import { mapAssessmentAnswers } from "../../matching/mapAnswers.ts";
import { matchAssessment } from "../../matching/match.ts";
import type {
  MatchReport,
  Opportunity,
  OpportunityMatch,
} from "../../matching/types.ts";
import { PREMIUM_OFFICIAL_LINKS, premiumFromMatchReport } from "./build.ts";

const mia = sideIncomePersonas.find((persona) => persona.slug === "students");
const priya = sideIncomePersonas.find((persona) => persona.slug === "parents");
const josh = sideIncomePersonas.find((persona) => persona.slug === "tradies");

if (!mia || !priya || !josh) {
  throw new Error("Missing side-income personas");
}

function fits(): OpportunityMatch["fits"] {
  return {
    budget: 1,
    time: 1,
    skill: 1,
    workStyle: 1,
    risk: 1,
    goal: 1,
    technology: 1,
    income: 1,
    incomeCompatible: true,
  };
}

function reportFor(
  opportunity: Opportunity,
  answers: AssessmentAnswers,
): MatchReport {
  const match: OpportunityMatch = {
    opportunity,
    eligible: true,
    score: 80,
    rank: 1,
    explanation: "Eligible match.",
    fits: fits(),
  };
  return {
    answers,
    mapped: mapAssessmentAnswers(answers),
    evaluatedCount: OPPORTUNITIES.length,
    eligibleCount: 1,
    ineligibleCount: OPPORTUNITIES.length - 1,
    matches: [match],
    top3: [match],
  };
}

const BANNED = [
  /sole trader/i,
  /you will earn/i,
  /you can earn/i,
  /guaranteed/i,
  /human review/i,
  /human-in-the-loop/i,
];

function assertSupportedClaims(text: string) {
  for (const pattern of BANNED) {
    assert.equal(pattern.test(text), false, pattern.source);
  }
  const figures = (text.match(/A\$\s?[\d,]+/g) ?? []).filter(
    (figure) => !/75,?000/.test(figure),
  );
  assert.deepEqual(figures, []);
}

test("every idea gets a four-week plan, messages, and no earnings figures", () => {
  for (const opportunity of OPPORTUNITIES) {
    const pack = premiumFromMatchReport(reportFor(opportunity, mia.answers));
    const text = JSON.stringify(pack);
    assert.equal(pack.ideas.length, 1, opportunity.id);
    const idea = pack.ideas[0]!;
    assert.equal(idea.weeks.length, 4, opportunity.id);
    assert.ok(idea.scripts.length >= 2 && idea.scripts.length <= 3, opportunity.id);
    for (const week of idea.weeks) {
      assert.ok(week.scheduledHours <= 3.001, `${opportunity.id} week ${week.week}`);
      assert.ok(week.steps.length > 0, opportunity.id);
    }
    assert.equal(pack.checkIns.length, 4);
    assert.match(pack.setupDisclaimer, /not financial, tax, or legal advice/i);
    assertSupportedClaims(text);
  }
});

test("Premium setup links to ABR, the ATO, and business.gov.au", () => {
  const pack = premiumFromMatchReport(
    reportFor(OPPORTUNITIES[0]!, mia.answers),
  );
  const hrefs = pack.setupItems.map((item) => item.href);
  assert.ok(hrefs.includes(PREMIUM_OFFICIAL_LINKS.abn));
  assert.ok(hrefs.includes(PREMIUM_OFFICIAL_LINKS.gst));
  assert.ok(hrefs.includes(PREMIUM_OFFICIAL_LINKS.records));
  assert.ok(hrefs.includes(PREMIUM_OFFICIAL_LINKS.insurance));
  assert.ok(hrefs.includes(PREMIUM_OFFICIAL_LINKS.licences));
  assert.match(JSON.stringify(pack), /A\$75,000/);
  assert.match(JSON.stringify(pack), /abr\.gov\.au/);
  assert.match(JSON.stringify(pack), /ato\.gov\.au/);
  assert.match(JSON.stringify(pack), /business\.gov\.au/);
});

test("a short week does not become a daily roster and skips cold pitches", () => {
  const report = matchAssessment(mia.answers);
  const pack = premiumFromMatchReport(report);
  const text = JSON.stringify(pack);
  assert.equal(text.includes("Email ten strangers"), false);
  assert.equal(text.includes("cold pitch"), false);
  assert.equal(text.includes("Cold-email"), false);
  for (const idea of pack.ideas) {
    for (const week of idea.weeks) {
      assert.ok(week.scheduledHours <= report.mapped.timeHours);
      for (const step of week.steps) {
        assert.equal(step.startsWith("Monday"), false);
        assert.equal(step.startsWith("Session"), false);
      }
    }
  }
  assertSupportedClaims(text);
});

test("school-hours tutoring uses sessions and tutoring platforms", () => {
  const report = matchAssessment(priya.answers);
  const pack = premiumFromMatchReport(report);
  const tutoring = pack.ideas.find((idea) => idea.ideaName === "Online Tutoring");
  assert.ok(tutoring);
  const platforms = tutoring.listings.map((listing) => listing.platform);
  assert.ok(platforms.includes("Superprof Australia"));
  assert.ok(platforms.includes("Airtasker"));
  assert.ok(platforms.includes("Gumtree"));
  assert.equal(platforms.includes("Shopify"), false);
  assert.match(JSON.stringify(tutoring.weeks), /Session \d/);
  assert.match(JSON.stringify(tutoring), /evenings or on weekends/i);
  assert.equal(JSON.stringify(tutoring).includes("webcam"), false);
});

test("a longer week can name weekdays, and trades do not open a paid lead plan", () => {
  const report = matchAssessment(josh.answers);
  const pack = premiumFromMatchReport(report);
  const trade = pack.ideas[0];
  assert.equal(trade?.ideaName, "Licensed trade call-outs");
  const platforms = trade.listings.map((listing) => listing.platform);
  assert.deepEqual(platforms, ["Airtasker", "Gumtree", "Facebook Marketplace"]);
  const text = JSON.stringify(pack);
  assert.match(text, /Monday:/);
  assert.match(text, /Do not start a hipages or ServiceSeeking plan/);
  assert.match(text, /already have an ABN/i);
  assert.match(text, /current licence/);
  for (const week of trade.weeks) {
    assert.ok(week.scheduledHours <= report.mapped.timeHours);
  }
  assert.equal(text.includes("cold pitch"), false);
});

test("investing is not given a marketplace listing", () => {
  const investing = OPPORTUNITIES.find((idea) => idea.id === "V9-04");
  assert.ok(investing);
  const pack = premiumFromMatchReport(reportFor(investing, mia.answers));
  const idea = pack.ideas[0]!;
  assert.equal(idea.listings.length, 0);
  assert.match(idea.listingNote ?? "", /Airtasker/);
  assert.match(JSON.stringify(idea), /not financial advice/i);
  assert.equal(JSON.stringify(idea.scripts).includes("Airtasker"), false);
});

test("social-media avoidance drops an Instagram listing", () => {
  const photography = OPPORTUNITIES.find((idea) => idea.id === "V9-17");
  assert.ok(photography);
  const answers: AssessmentAnswers = {
    ...mia.answers,
    avoidances: ["Creating social media content"],
    budget: "500 - 2000 dollars",
  };
  const pack = premiumFromMatchReport(reportFor(photography, answers));
  const platforms = pack.ideas[0]!.listings.map((listing) => listing.platform);
  assert.equal(platforms.includes("Instagram"), false);
  assert.ok(platforms.includes("Gumtree"));
  assert.ok(platforms.includes("Facebook Marketplace"));
});

test("a step that costs more than the budget is left out", () => {
  const photography = OPPORTUNITIES.find((idea) => idea.id === "V9-17");
  assert.ok(photography);
  const answers: AssessmentAnswers = {
    ...mia.answers,
    avoidances: [],
    budget: "0 dollars",
  };
  const pack = premiumFromMatchReport(reportFor(photography, answers));
  const text = JSON.stringify(pack.ideas[0]);
  assert.match(text, /cost more than the budget you named/);
  assert.equal(text.includes("Buy a new camera body"), false);
});
