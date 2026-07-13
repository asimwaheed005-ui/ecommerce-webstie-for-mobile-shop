import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import FloatingWhatsApp from "@/components/FloatingWhatsApp";
import Providers from "@/components/Providers";
import { absoluteUrl, siteConfig } from "@/lib/site";

export const metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: "TechCapital Mobile Shop G-11 Islamabad | iPhone & Samsung Prices",
    template: "%s | TechCapital Islamabad",
  },
  description: siteConfig.description,
  keywords: siteConfig.keywords,
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "TechCapital Mobile Shop G-11 Islamabad",
    description: siteConfig.description,
    url: siteConfig.url,
    siteName: siteConfig.name,
    locale: "en_PK",
    type: "website",
  },
  robots: {
    index: true,
    follow: true,
  },
  verification: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION
    ? { google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION }
    : undefined,
};

export default function RootLayout({ children }) {
  const localBusinessJsonLd = {
    "@context": "https://schema.org",
    "@type": "MobilePhoneStore",
    name: siteConfig.name,
    url: siteConfig.url,
    telephone: siteConfig.phone,
    image: absoluteUrl("/icon.png"),
    address: {
      "@type": "PostalAddress",
      streetAddress: "Silver City Plaza, near Faisal Bank, G-11 Markaz",
      addressLocality: "Islamabad",
      addressCountry: "PK",
    },
    areaServed: "Islamabad",
    sameAs: Object.values(siteConfig.socials),
  };

  return (
    <html lang="en">
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessJsonLd) }}
        />
        <Providers>
          <Header />
          <main className="min-h-[70vh]">{children}</main>
          <Footer />
          <FloatingWhatsApp />
        </Providers>
      </body>
    </html>
  );
}
