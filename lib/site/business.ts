/**
 * Owner-supplied business facts. Leave a field empty until it is true.
 * Empty fields are not shown on the site and are not invented here.
 */
export type Testimonial = {
  quote: string;
  name: string;
};

export type BusinessDetails = {
  /** Operator’s name. Empty until the owner supplies it. */
  legalName: string;
  /** Unused display label. Leave empty. */
  operatorKind: string;
  /** Australian Business Number, kept in the display format the owner gave. */
  abn: string;
  /** Public contact email. Empty until supplied. */
  contactEmail: string;
  /** Refund wording the owner is willing to publish. Empty until supplied. */
  refundPolicy: string;
  /** About-page copy. Empty until supplied. The page stays unpublished while this is empty. */
  about: string;
  /** Real customer quotes. Leave the list empty until the owner has them. */
  testimonials: readonly Testimonial[];
};

export const business: BusinessDetails = {
  legalName: "Wafa Abdalla",
  operatorKind: "",
  abn: "94 203 108 486",
  contactEmail: "moneyfinderapp@gmail.com",
  refundPolicy:
    "If your Money Map doesn't fit your situation, email moneyfinderapp@gmail.com within 14 days of purchase and we'll refund you in full. No forms, no hoops. This is on top of your rights under Australian Consumer Law, which this policy doesn't limit.",
  about: `Money Finder started with a simple question: what could you earn on the side if you had a clearer picture of what actually fits your life?

When you're busy getting through the week, it's hard to sort real opportunities from the noise. Most side-hustle lists don't account for your hours, your budget or your skills. We built Money Finder to give you a place to pause, look at your situation and find an idea worth your time.

Our 12-question assessment creates a personalised Money Map based on your answers. It shows your top three income ideas, why each one fits, and a practical first week sized to your time and budget, plus what to avoid based on what you told us.

We believe exploring extra income should feel straightforward and free of hype. There are no income promises. You decide what you're ready to try.

Questions? Email moneyfinderapp@gmail.com.

Ready to see what fits? Get your Money Map.`,
  testimonials: [],
};

/** Footer line, for example "Wafa Abdalla · ABN 94 203 108 486". */
export function operatorLine(): string {
  const name = business.legalName.trim();
  const abn = business.abn.trim();
  if (name && abn) return `${name} · ABN ${abn}`;
  if (abn) return `ABN ${abn}`;
  return name;
}

/** Terms sentence. Null when the owner has not supplied a name or ABN. */
export function operatorStatement(): string | null {
  const name = business.legalName.trim();
  const abn = business.abn.trim();
  if (!name && !abn) return null;
  const parts: string[] = [];
  if (name) parts.push(`Money Finder is operated by ${name}.`);
  if (abn) parts.push(`ABN ${abn}.`);
  return parts.join(" ");
}

export function filled(value: string): boolean {
  return value.trim().length > 0;
}

export function publishedTestimonials(): readonly Testimonial[] {
  return business.testimonials.filter(
    (item) => filled(item.quote) && filled(item.name),
  );
}
