import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SideIncomeGuidePage } from "@/components/marketing/SideIncomeGuidePage";
import { SideIncomePage } from "@/components/marketing/SideIncomePage";
import {
  sideIncomeGuideBySlug,
  sideIncomeGuides,
} from "@/lib/marketing/sideIncomeGuides";
import {
  sideIncomePersonaBySlug,
  sideIncomePersonas,
} from "@/lib/marketing/sideIncomePersonas";
import { absoluteSiteUrl } from "@/lib/site/publicSite";

export const dynamicParams = false;

export function generateStaticParams() {
  return [
    ...sideIncomePersonas.map((persona) => ({ slug: persona.slug })),
    ...sideIncomeGuides.map((guide) => ({ slug: guide.slug })),
  ];
}

function indexedMetadata(
  title: string,
  description: string,
  path: string,
): Metadata {
  const url = absoluteSiteUrl(path);
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      locale: "en_AU",
      type: "website",
      siteName: "Money Finder",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
    robots: { index: true, follow: true },
  };
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const persona = sideIncomePersonaBySlug(slug);
  if (persona) {
    return indexedMetadata(
      persona.metaTitle,
      persona.metaDescription,
      persona.path,
    );
  }
  const guide = sideIncomeGuideBySlug(slug);
  if (guide) {
    return indexedMetadata(guide.metaTitle, guide.metaDescription, guide.path);
  }
  return { title: "Money Finder" };
}

export default async function SideIncomeRoute({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const persona = sideIncomePersonaBySlug(slug);
  if (persona) {
    return <SideIncomePage persona={persona} />;
  }
  const guide = sideIncomeGuideBySlug(slug);
  if (guide) {
    return <SideIncomeGuidePage guide={guide} />;
  }
  notFound();
}
