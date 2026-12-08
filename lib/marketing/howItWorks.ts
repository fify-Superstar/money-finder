/**
 * Copy for the /how-it-works page. Every line restates something the homepage,
 * pricing cards, FAQ, terms or the assessment itself already says.
 * No income figures, stats, testimonials or promises.
 */
import { QUESTIONS } from "../assessment/engine.ts";
import { SITE_ORIGIN } from "../site/publicSite.ts";

export const HOW_IT_WORKS_PATH = "/how-it-works";
export const HOW_IT_WORKS_URL = `${SITE_ORIGIN}${HOW_IT_WORKS_PATH}`;
/** begin_checkout `location` for every checkout button on this page. */
export const HOW_IT_WORKS_LOCATION = "how_it_works";

export const howItWorksMetaTitle = "How Money Finder works — Money Finder";
export const howItWorksMetaDescription =
  "From checkout to your personalised Top 3: how the 12-question Money Map works, what you receive, and what it is not. Ranked fits, not a promise of income.";

export const howItWorksHero = {
  eyebrow: "HOW IT WORKS",
  headline: "From twelve questions to your top three.",
  lede: "Money Finder is a personalised Money Map. You answer a short assessment, and the matcher ranks income opportunities against your skills, time, budget, working style and goals.",
  chips: ["Secure Stripe checkout", "One-time payment", "No subscription"],
  note: "Ranked fits, not a promise of income.",
} as const;

/** What the 12 questions cover, in the order the assessment asks them. */
export const howItWorksQuestionTopics = [
  "your first name and email",
  "your main goal for the next six months",
  "hours per week you can give",
  "your skill set",
  "a realistic starting budget",
  "your preferred working style",
  "comfort with new technology",
  "assets and experience you could use (optional)",
  "your risk tolerance",
  "what you would most like to avoid (optional)",
  "the extra monthly income you would ideally like (optional)",
] as const;

export const howItWorksSteps = [
  {
    number: "01",
    title: "Choose your Money Map and pay once",
    body: "Pay securely with Stripe. A$47 is a one-time payment with no subscription. Stripe confirms your payment, then the assessment opens.",
  },
  {
    number: "02",
    title: "Answer 12 questions",
    body: "Most people finish in about five to ten minutes. Some questions are optional, including the extra income you would like.",
  },
  {
    number: "03",
    title: "The matcher ranks your fits",
    body: "Your answers are compared with income opportunities. Your top three come back ranked, each with a score out of 100 and a reason it fits. Scores measure fit with your answers, not earnings potential.",
  },
  {
    number: "04",
    title: "Use your Money Map",
    body: "Read why each option fits, then use the practical first actions and milestones to explore it. You can print or save your Money Map as a PDF, and you can retake the assessment to start a fresh questionnaire.",
  },
] as const;

export const howItWorksTiers = [
  {
    name: "Standard · A$47",
    title: "Automated Money Map",
    points: [
      "Ranked Top 3, match scores, and why each one fits",
      "Standard first actions from the matching engine",
      "You plan the week yourself",
    ],
  },
  {
    name: "Premium · A$97",
    title: "Personal Money Map",
    points: [
      "The same assessment and Top 3",
      "A 30-day plan for each of your Top 3, a starter kit, and an Australian setup checklist",
      "Four weekly check-in prompts in your Money Map and PDF, not emailed",
    ],
  },
] as const;

export const howItWorksTierNote =
  "All of it is generated automatically from your answers. Neither tier guarantees income, clients, or work.";

export const howItWorksPreview = {
  title: "Try a free preview first",
  body: "The free preview asks four questions and shows one matching idea. If you leave an email, it saves those answers and shows the preview Top 3 on the page. It does not email you a Money Map, and it is not the paid 12-question assessment.",
  linkLabel: "Try the free preview",
  href: "/preview",
} as const;

export const howItWorksStorage = {
  title: "Where your Money Map lives",
  paragraphs: [
    "Your Money Map is generated from your answers and saved in this browser for that paid checkout. Closing the tab does not delete it. It is not emailed, and another device will not have it. Clearing this browser's site data deletes it.",
    "Keep your checkout confirmation link so you can return on the same browser.",
  ],
} as const;

export const howItWorksLimits = {
  title: "What Money Finder is not",
  paragraphs: [
    "Money Finder is not financial advice, investment advice, tax advice, or employment placement. It is a matching tool that ranks opportunities from your answers.",
    "It does not guarantee income. What you earn depends on your circumstances, effort, skills, and market demand.",
  ],
} as const;

export const howItWorksFaqs = [
  {
    question: "What is Money Finder?",
    answer:
      "Money Finder is a personalised digital Money Map. You answer a short assessment, and the system ranks income opportunities based on your skills, time, budget, working style, and goals.",
  },
  {
    question: "How long does the assessment take?",
    answer:
      "Most people finish in about five to ten minutes. There are twelve focused questions. Some items, including desired additional income, are optional.",
  },
  {
    question: "What do I receive?",
    answer:
      "A personalised Money Map with your strongest matches, scores, explanations, first actions, and milestones. It is generated from your answers and saved in this browser for that paid checkout. Closing the tab does not delete it. It is not emailed, and another device will not have it.",
  },
  {
    question: "Can I retake the assessment?",
    answer:
      "Yes. After you have a Money Map, you can retake the assessment. A retake starts a fresh questionnaire rather than showing a completed screen.",
  },
] as const;

export const howItWorksQuestionCount = QUESTIONS.length;
