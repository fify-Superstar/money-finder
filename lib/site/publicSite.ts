import { sideIncomeGuides } from "../marketing/sideIncomeGuides.ts";
import { sideIncomePersonas } from "../marketing/sideIncomePersonas.ts";
import { business, filled } from "./business.ts";

export const SITE_ORIGIN = "https://www.moneyfinderapp.com";

export type PublicPage = {
  path:
    | "/"
    | "/privacy"
    | "/terms"
    | "/about"
    | "/partners"
    | "/how-it-works"
    | (typeof sideIncomePersonas)[number]["path"]
    | (typeof sideIncomeGuides)[number]["path"];
  changeFrequency: "monthly" | "yearly";
  priority: number;
};

/** Pages a stranger can read without paying. Paid routes stay out of the sitemap. */
export function publicPages(): PublicPage[] {
  const pages: PublicPage[] = [
    { path: "/", changeFrequency: "monthly", priority: 1 },
  ];
  for (const persona of sideIncomePersonas) {
    pages.push({
      path: persona.path,
      changeFrequency: "monthly",
      priority: 0.8,
    });
  }
  for (const guide of sideIncomeGuides) {
    pages.push({
      path: guide.path,
      changeFrequency: "monthly",
      priority: 0.8,
    });
  }
  pages.push(
    { path: "/privacy", changeFrequency: "yearly", priority: 0.3 },
    { path: "/terms", changeFrequency: "yearly", priority: 0.3 },
  );
  if (filled(business.about)) {
    pages.push({ path: "/about", changeFrequency: "yearly", priority: 0.4 });
  }
  pages.push({ path: "/partners", changeFrequency: "monthly", priority: 0.5 });
  pages.push({ path: "/how-it-works", changeFrequency: "monthly", priority: 0.6 });
  return pages;
}

export function absoluteSiteUrl(path: string): string {
  if (path === "/") return `${SITE_ORIGIN}/`;
  return `${SITE_ORIGIN}${path}`;
}
