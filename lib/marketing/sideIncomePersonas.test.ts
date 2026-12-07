import assert from "node:assert/strict";
import test from "node:test";
import { CANONICAL_OPPORTUNITY_COUNT } from "../matching/types.ts";
import { customerFacingExplanation } from "../results/customerCopy.ts";
import { sideIncomeJsonLdMarkup } from "../site/sideIncomeJsonLd.ts";
import {
  heroChips,
  moneyMapForAnswers,
  personaAnswersAreQuizOptions,
  quizAnswerLines,
  sideIncomePersonas,
  warmConstraints,
} from "./sideIncomePersonas.ts";

const BANNED = [
  "guarantee",
  "testimonial",
  "thousands of",
  "you will earn",
  "you'll earn",
  "success rate",
  "join ",
];

test("four fictional side-income pages use quiz answers and the real matcher", () => {
  assert.deepEqual(
    sideIncomePersonas.map((persona) => persona.slug),
    ["students", "parents", "office-workers", "tradies"],
  );

  for (const persona of sideIncomePersonas) {
    assert.equal(persona.path, `/side-income/${persona.slug}`);
    assert.equal(personaAnswersAreQuizOptions(persona.answers), true);
    assert.equal(persona.answers.email.includes("@"), true);
    assert.equal(persona.evaluatedCount, CANONICAL_OPPORTUNITY_COUNT);
    assert.ok(persona.eligibleCount >= 3);
    assert.equal(persona.map.matches.length, 3);
    assert.deepEqual(persona.map, moneyMapForAnswers(persona.answers));
    assert.match(persona.map.situation, /not a promise of income/);
    assert.match(persona.metaDescription, /not a promise of income/);
    assert.match(persona.metaDescription, /A\$47/);
    assert.match(persona.metaDescription, /[Ff]ictional/);
    assert.ok(persona.metaDescription.length <= 160);
    assert.match(persona.imageAlt, /not a promise of income/);
    assert.match(persona.story.join(" "), /not a customer/);

    const chips = heroChips(persona.answers);
    assert.equal(chips.length, 4);
    assert.ok(chips.every((chip) => chip.trim().length > 0));

    const quiz = quizAnswerLines(persona.answers);
    assert.equal(
      quiz.some((line) => line.detail.includes("@")),
      false,
    );
    assert.equal(
      quiz.find((line) => line.label === "Goal")?.detail,
      persona.answers.goal,
    );
    assert.equal(
      quiz.find((line) => line.label === "Skills")?.detail,
      persona.answers.skill,
    );
    assert.equal(
      warmConstraints(persona.answers).find((line) => line.label === "Skills")
        ?.detail,
      persona.answers.skill,
    );

    const published = [
      persona.headline,
      persona.lede,
      persona.cardBlurb,
      persona.metaTitle,
      persona.metaDescription,
      persona.imageAlt,
      ...persona.story,
      ...warmConstraints(persona.answers).map((line) => line.detail),
    ]
      .join("\n")
      .toLowerCase();
    for (const phrase of BANNED) {
      assert.equal(published.includes(phrase), false, `${persona.slug} ${phrase}`);
    }
    assert.equal(published.includes(persona.answers.email.toLowerCase()), false);

    for (const match of persona.map.matches) {
      assert.equal(
        customerFacingExplanation(match.explanation).includes("Eligible match;"),
        false,
      );
      assert.equal(match.actions.length, 3);
    }

    const jsonLd = sideIncomeJsonLdMarkup(persona);
    assert.match(jsonLd, /"@type":"WebPage"/);
    assert.match(jsonLd, new RegExp(persona.path.replaceAll("/", "\\/")));
    assert.equal(jsonLd.includes("aggregateRating"), false);
    assert.equal(jsonLd.includes('"review"'), false);
    assert.equal(jsonLd.includes('"price"'), false);
    assert.equal(jsonLd.includes(persona.answers.email), false);
  }
});

test("customer-facing explanations replace internal income notes", () => {
  assert.match(
    customerFacingExplanation(
      "Eligible match; your income target is above the listed opportunity potential.",
    ),
    /higher than this opportunity's listed range/,
  );
  assert.equal(
    customerFacingExplanation(
      "Eligible match; the listed income potential is compatible with your target.",
    ).includes("Eligible match;"),
    false,
  );
});
