/**
 * Owner-supplied business facts. Leave a field empty until it is true.
 * Empty fields are not shown on the site and are not invented here.
 */
export type Testimonial = {
  quote: string;
  name: string;
};

export type BusinessDetails = {
  /** Registered legal name. Empty until the owner supplies it. */
  legalName: string;
  /** Australian Business Number, digits only or with spaces. Empty until supplied. */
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
  legalName: "",
  abn: "",
  contactEmail: "",
  refundPolicy: "",
  about: "",
  testimonials: [],
};

export function filled(value: string): boolean {
  return value.trim().length > 0;
}

export function publishedTestimonials(): readonly Testimonial[] {
  return business.testimonials.filter(
    (item) => filled(item.quote) && filled(item.name),
  );
}
