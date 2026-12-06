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
  /** How they trade, for example "sole trader". Empty until supplied. */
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
  operatorKind: "sole trader",
  abn: "94 203 108 486",
  contactEmail: "moneyfinderapp@gmail.com",
  refundPolicy:
    "If your Money Map doesn't fit your situation, email moneyfinderapp@gmail.com within 14 days of purchase and we'll refund you in full. No forms, no hoops. This is on top of your rights under Australian Consumer Law, which this policy doesn't limit.",
  about: `I made Money Finder. I'm Wafa Abdalla, a sole trader based in Melbourne (ABN 94 203 108 486).

I built it to help Australians find a realistic side-income idea that fits their time, budget, skills, and the things they'd rather avoid. Every Money Map is generated from your answers. It does not promise income.

If you have a question, email moneyfinderapp@gmail.com.`,
  testimonials: [],
};

/** Compact footer line, for example "Wafa Abdalla, sole trader". */
export function operatorLine(): string {
  const name = business.legalName.trim();
  const kind = business.operatorKind.trim();
  if (name && kind) return `${name}, ${kind}`;
  return name || kind;
}

/** Terms sentence. Null when the owner has not supplied a name, status, or ABN. */
export function operatorStatement(): string | null {
  const name = business.legalName.trim();
  const kind = business.operatorKind.trim();
  const abn = business.abn.trim();
  if (!name && !kind && !abn) return null;
  const who =
    name && kind ? `${name}, trading as a ${kind}` : name || `a ${kind}`;
  const parts: string[] = [];
  if (name || kind) parts.push(`Money Finder is operated by ${who}.`);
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
