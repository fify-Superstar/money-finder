import type { Metadata } from "next";
import Script from "next/script";
import { Newsreader, Outfit } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SkipLink } from "@/components/layout/SkipLink";
import { getCustomerStartHref, isPaymentLinked } from "@/lib/payment/handoff";
import { siteJsonLdMarkup } from "@/lib/site/jsonLd";
import "./globals.css";

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
  display: "swap",
});

const newsreader = Newsreader({
  subsets: ["latin"],
  variable: "--font-newsreader",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://www.moneyfinderapp.com"),
  openGraph: {
    type: "website",
    locale: "en_AU",
    url: "https://www.moneyfinderapp.com/",
    siteName: "Money Finder",
    title: "Money Finder — Your personalised Money Map",
    description: "Your Top 3 income opportunities, why they fit, and practical first steps. Ranked fits, not a promise of income.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Money Finder — Your personalised Money Map",
    description: "Your Top 3 income opportunities, why they fit, and practical first steps.",
    images: ["/opengraph-image"],
  },
  title: "Money Finder — Personalised Money Map",
  description:
    "A personalised Money Map of income opportunities based on your skills, time, budget and goals. Ranked fits, not a promise of income.",
  icons: {
    icon: [{ url: "/favicon.ico", sizes: "16x16", type: "image/x-icon" }],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  const paymentLinked = isPaymentLinked();
  const startHref = paymentLinked ? "/#pricing" : getCustomerStartHref();

  return (
    <html
      lang="en-AU"
      className={`${outfit.variable} ${newsreader.variable} h-full`}
    >
      <body className="min-h-dvh bg-paper font-sans text-ink antialiased">
        <div className="flex min-h-dvh flex-col">
          <SkipLink />
          <SiteHeader startHref={startHref} paymentLinked={paymentLinked} />
          <main id="main-content" className="flex-1">
            {children}
          </main>
          <SiteFooter paymentLinked={paymentLinked} />
        </div>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: siteJsonLdMarkup() }}
        />
        <Analytics />
        <Script
          src="https://www.googletagmanager.com/gtag/js?id=G-4BR3XEQRF0"
          strategy="afterInteractive"
        />
        <Script id="google-analytics" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', 'G-4BR3XEQRF0');
          `}
        </Script>
      </body>
    </html>
  );
}
