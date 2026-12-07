import type { SideIncomeGuide } from "../marketing/sideIncomeGuides.ts";
import type { SideIncomePersona } from "../marketing/sideIncomePersonas.ts";
import { absoluteSiteUrl, SITE_ORIGIN } from "./publicSite.ts";

type IndexedPage = {
  metaTitle: string;
  metaDescription: string;
  path: string;
  breadcrumbLabel: string;
};

/** Public-page structured data. No reviews, ratings, prices, or FAQ markup. */
function indexedPageJsonLd(page: IndexedPage) {
  const url = absoluteSiteUrl(page.path);
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        name: page.metaTitle,
        description: page.metaDescription,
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
            name: page.breadcrumbLabel,
            item: url,
          },
        ],
      },
    ],
  };
}

export function sideIncomeJsonLd(persona: SideIncomePersona) {
  return indexedPageJsonLd({
    metaTitle: persona.metaTitle,
    metaDescription: persona.metaDescription,
    path: persona.path,
    breadcrumbLabel: persona.audienceLabel,
  });
}

export function sideIncomeGuideJsonLd(guide: SideIncomeGuide) {
  return indexedPageJsonLd({
    metaTitle: guide.metaTitle,
    metaDescription: guide.metaDescription,
    path: guide.path,
    breadcrumbLabel: guide.navLabel,
  });
}

export function sideIncomeJsonLdMarkup(persona: SideIncomePersona): string {
  return JSON.stringify(sideIncomeJsonLd(persona)).replace(/</g, "\\u003c");
}
