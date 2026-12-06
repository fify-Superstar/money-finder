import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SideIncomePage } from "@/components/marketing/SideIncomePage";
import {
  sideIncomePersonaBySlug,
  sideIncomePersonas,
} from "@/lib/marketing/sideIncomePersonas";
import { absoluteSiteUrl } from "@/lib/site/publicSite";

export const dynamicParams = false;

export function generateStaticParams() {
  return sideIncomePersonas.map((persona) => ({ slug: persona.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const persona = sideIncomePersonaBySlug(slug);
  if (!persona) {
    return { title: "Money Finder" };
  }

  const url = absoluteSiteUrl(persona.path);
  return {
    title: persona.metaTitle,
    description: persona.metaDescription,
    alternates: { canonical: url },
    openGraph: {
      title: persona.metaTitle,
      description: persona.metaDescription,
      url,
      locale: "en_AU",
      type: "website",
      siteName: "Money Finder",
    },
    twitter: {
      card: "summary_large_image",
      title: persona.metaTitle,
      description: persona.metaDescription,
    },
    robots: { index: true, follow: true },
  };
}

export default async function SideIncomePersonaRoute({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const persona = sideIncomePersonaBySlug(slug);
  if (!persona) {
    notFound();
  }
  return <SideIncomePage persona={persona} />;
}
