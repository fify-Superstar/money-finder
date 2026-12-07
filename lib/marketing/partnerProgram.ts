export const PARTNER_PATH = "/partners" as const;

export const partnerMetaTitle = "Partner Program — Money Finder";

export const partnerMetaDescription =
  "Join the Money Finder Partner Program. A free code, your own link, and 30% of each A$47 sale for creators in Australia.";

export const partnerHeadline = "Join the Money Finder Partner Program";

export const partnerIntro =
  "Creators in Australia who make budgeting, saving, and side-income content can apply. You get a free code to try it first, your own link, and 30% of every sale through that link.";

export const partnerProductHeading = "What Money Finder is";

export const partnerProductParagraphs = [
  "Money Finder is a one-time A$47 Money Map for people in Australia. Answer 12 questions. You get your top three income ideas, why they fit, and practical first steps.",
  "There is no subscription. Results are ranked fits, not a promise of income. Money Finder is not financial advice.",
] as const;

export const partnerBenefitsHeading = "What partners get";

export const partnerBenefits = [
  {
    title: "A free code",
    body: "A free code to try it first.",
  },
  {
    title: "Your own link",
    body: "You get your own link.",
  },
  {
    title: "30% of every sale",
    body: "30% of every sale through your link, about A$14 per A$47 sale, net of refunds. Last-click within 30 days.",
  },
  {
    title: "Monthly payouts",
    body: "Monthly payouts by bank transfer or PayID, by the 15th for the previous month. A$20 minimum.",
  },
  {
    title: "Free to join",
    body: "Free to join. Nothing to buy.",
  },
  {
    title: "Clear #Ad disclosure",
    body: "Posts need a clear #Ad disclosure.",
  },
] as const;

export const partnerFaqHeading = "Short answers";

export const partnerFaqs = [
  {
    question: "Who is it for?",
    answer:
      "Creators in Australia who make budgeting, saving, and side-income content.",
  },
  {
    question: "How does tracking work?",
    answer:
      "You get your own link. 30% of every sale through that link, about A$14 per A$47 sale, net of refunds. Last-click within 30 days.",
  },
  {
    question: "When do you get paid?",
    answer:
      "Monthly payouts by bank transfer or PayID, by the 15th for the previous month. A$20 minimum.",
  },
  {
    question: "What can you say, and what can’t you say?",
    answer:
      "No income promises. Results are ranked fits, not a promise of income. Money Finder is not financial advice. Buyers have a 14-day refund. Posts need a clear #Ad disclosure.",
  },
] as const;

export const partnerApplyLabel = "Apply by email";

export const partnerInstagramLead = "or";

export const partnerInstagramCta =
  "DM PARTNER to @moneyfindermap on Instagram";

export const partnerInstagramUrl = "https://www.instagram.com/moneyfindermap/";

const partnerApplyFields = [
  "Name:",
  "Instagram / TikTok / site handle:",
  "Audience size:",
  "Preferred payout method (bank transfer or PayID):",
] as const;

export function partnerApplyMailto(): string {
  return `mailto:moneyfinderapp@gmail.com?subject=Partner%20Program&body=${encodeURIComponent(partnerApplyFields.join("\n\n"))}`;
}

export function partnerProgramText(): string {
  return [
    partnerMetaTitle,
    partnerMetaDescription,
    partnerHeadline,
    partnerIntro,
    partnerProductHeading,
    ...partnerProductParagraphs,
    partnerBenefitsHeading,
    ...partnerBenefits.flatMap((item) => [item.title, item.body]),
    partnerFaqHeading,
    ...partnerFaqs.flatMap((item) => [item.question, item.answer]),
    partnerApplyLabel,
    partnerInstagramLead,
    partnerInstagramCta,
    partnerInstagramUrl,
    partnerApplyMailto(),
  ].join("\n");
}
