import { business, filled } from "./business.ts";
import { SITE_ORIGIN } from "./publicSite.ts";

export type JsonLdNode = Record<string, unknown>;

/**
 * Structured data limited to facts the site already states.
 * Legal name, ABN, email, and reviews are included only when the owner filled them in.
 */
export function siteJsonLd(): JsonLdNode[] {
  const organization: JsonLdNode = {
    "@type": "Organization",
    name: "Money Finder",
    url: `${SITE_ORIGIN}/`,
  };
  if (filled(business.legalName)) {
    organization.legalName = business.legalName.trim();
  }
  if (filled(business.abn)) {
    organization.taxID = business.abn.trim();
  }
  if (filled(business.contactEmail)) {
    organization.email = business.contactEmail.trim();
  }

  const product: JsonLdNode = {
    "@type": "Product",
    name: "Money Finder Money Map",
    description:
      "A one-time A$47 personalised Top 3 of income ideas from a 12-question assessment, with fit scores, reasons and first steps. Ranked fits, not a promise of income.",
    brand: { "@type": "Brand", name: "Money Finder" },
    offers: {
      "@type": "Offer",
      price: "47",
      priceCurrency: "AUD",
      url: `${SITE_ORIGIN}/#pricing`,
      availability: "https://schema.org/InStock",
    },
  };

  return [
    { "@context": "https://schema.org", ...organization },
    { "@context": "https://schema.org", ...product },
  ];
}

export function siteJsonLdMarkup(): string {
  return JSON.stringify(siteJsonLd()).replace(/</g, "\\u003c");
}
