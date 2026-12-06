import type { SideIncomePersona } from "../marketing/sideIncomePersonas.ts";
import { absoluteSiteUrl, SITE_ORIGIN } from "./publicSite.ts";

/** Public-page structured data. No reviews, ratings, or prices beyond the page copy. */
export function sideIncomeJsonLd(persona: SideIncomePersona) {
  const url = absoluteSiteUrl(persona.path);
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        name: persona.metaTitle,
        description: persona.metaDescription,
        url,
        inLanguage: "en-AU",
        isPartOf: {
          "@type": "WebSite",
          name: "Money Finder",
          url: `${SITE_ORIGIN}/`,
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Home",
            item: `${SITE_ORIGIN}/`,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: persona.audienceLabel,
            item: url,
          },
        ],
      },
    ],
  };
}

export function sideIncomeJsonLdMarkup(persona: SideIncomePersona): string {
  return JSON.stringify(sideIncomeJsonLd(persona)).replace(/</g, "\\u003c");
}
