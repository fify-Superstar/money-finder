import type { Metadata } from "next";
import { PartnerProgramPage } from "@/components/marketing/PartnerProgramPage";
import {
  partnerMetaDescription,
  partnerMetaTitle,
} from "@/lib/marketing/partnerProgram";
import { SITE_ORIGIN } from "@/lib/site/publicSite";

const partnerUrl = `${SITE_ORIGIN}/partners`;

export const metadata: Metadata = {
  title: partnerMetaTitle,
  description: partnerMetaDescription,
  alternates: { canonical: partnerUrl },
  openGraph: {
    title: partnerMetaTitle,
    description: partnerMetaDescription,
    url: partnerUrl,
    locale: "en_AU",
    type: "website",
    siteName: "Money Finder",
    images: ["/opengraph-image"],
  },
  twitter: {
    card: "summary_large_image",
    title: partnerMetaTitle,
    description: partnerMetaDescription,
    images: ["/opengraph-image"],
  },
  robots: { index: true, follow: true },
};

export default function PartnersPage() {
  return <PartnerProgramPage />;
}
