import type { Metadata } from "next";
import { Cinzel, Inter } from "next/font/google";
import "./globals.css";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { siteConfig } from "@/lib/site-config";
import { CartProvider } from "@/lib/cart-context";
import { CookieConsent } from "@/components/cookie-consent";
import { AnalyticsGate } from "@/components/analytics-gate";
import { JsonLd } from "@/components/json-ld";

const cinzel = Cinzel({
  variable: "--font-cinzel",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: `${siteConfig.name} | Filipino Martial Arts — Stockton, CA`,
    template: `%s | ${siteConfig.name}`,
  },
  description: siteConfig.description,
  metadataBase: new URL(siteConfig.url),
  openGraph: {
    type: "website",
    siteName: siteConfig.name,
    title: `${siteConfig.name} — home of the Mestizo Method`,
    description: siteConfig.description,
    images: [{ url: "/brand/og-base.jpg", width: 1200, height: 630, alt: "The New Dragons Rising crest over the dojo floor." }],
  },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${cinzel.variable} ${inter.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-black text-text-body">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-sm focus:bg-white focus:px-4 focus:py-2 focus:text-black"
        >
          Skip to content
        </a>
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "SportsActivityLocation",
            name: siteConfig.name,
            description: siteConfig.description,
            url: siteConfig.url,
            telephone: siteConfig.contact.phone,
            email: siteConfig.contact.email,
            address: {
              "@type": "PostalAddress",
              streetAddress: siteConfig.contact.address.line1,
              addressLocality: siteConfig.contact.address.city,
              addressRegion: siteConfig.contact.address.state,
              postalCode: siteConfig.contact.address.zip,
              addressCountry: "US",
            },
            sameAs: [],
          }}
        />
        <CartProvider>
          <SiteHeader />
          <main id="main" className="flex-1">{children}</main>
          <SiteFooter />
          <CookieConsent />
          <AnalyticsGate />
        </CartProvider>
      </body>
    </html>
  );
}
