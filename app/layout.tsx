import type { Metadata, Viewport } from "next";
import { cookies } from "next/headers";
import { Noto_Sans, Noto_Sans_Devanagari, Poppins } from "next/font/google";
import "./globals.css";
import { LanguageProvider } from "@/components/providers/LanguageProvider";
import { SiteContentProvider } from "@/components/providers/SiteContentProvider";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { FloatingActions } from "@/components/layout/FloatingActions";
import { RevealObserver } from "@/components/ui/RevealObserver";
import { siteConfig } from "@/site.config";
import type { Lang } from "@/lib/translations";
import { DEFAULT_SITE_CONTENT } from "@/lib/site-content";
import { readSiteContent } from "@/lib/site-content-store";

const siteUrl = siteConfig.url;

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-poppins",
  display: "swap",
});

const notoSans = Noto_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-noto-sans",
  display: "swap",
});

const notoSansDevanagari = Noto_Sans_Devanagari({
  subsets: ["devanagari"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-noto-devanagari",
  display: "swap",
});

const defaultTitle = `${siteConfig.name.en} | Bharatpur-15, Chitwan`;
const description =
  `${siteConfig.name.en} is a member-owned saving and credit cooperative in ${siteConfig.address.en}. Established ${siteConfig.established}, Registration No. ${siteConfig.registrationNo}, Cooperative Code ${siteConfig.cooperativeCode}, PAN ${siteConfig.panNo}.`;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  verification: process.env.GOOGLE_SITE_VERIFICATION
    ? { google: process.env.GOOGLE_SITE_VERIFICATION }
    : undefined,
  title: {
    default: defaultTitle,
    template: "%s | Narmada Saving & Credit",
  },
  description,
  applicationName: siteConfig.name.en,
  authors: [{ name: siteConfig.name.en }],
  creator: siteConfig.name.en,
  publisher: siteConfig.name.en,
  keywords: [
    siteConfig.name.en,
    "Narmada Saving & Credit",
    "saving and credit cooperative Chitwan",
    "cooperative Bharatpur",
    "Narmadeshor Tole Chitwan",
    "बचत तथा ऋण सहकारी चितवन",
  ],
  category: "finance",
  alternates: {
    canonical: "/",
    languages: {
      "en-NP": "/",
      "ne-NP": "/",
    },
  },
  openGraph: {
    type: "website",
    locale: "en_NP",
    alternateLocale: ["ne_NP"],
    url: siteUrl,
    siteName: siteConfig.name.en,
    title: defaultTitle,
    description,
    images: [
      {
        url: "/images/narmada-social-card.png",
        width: 1200,
        height: 630,
        alt: siteConfig.name.en,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: defaultTitle,
    description,
    images: ["/images/narmada-social-card.png"],
  },
  icons: {
    icon: [
      { url: "/icon.png", type: "image/png" },
      { url: "/favicon.ico", type: "image/x-icon" },
    ],
    apple: "/apple-icon.png",
  },
  manifest: "/manifest.webmanifest",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
    },
  },
};

export const viewport: Viewport = {
  themeColor: "#0F5132",
  width: "device-width",
  initialScale: 1,
};

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const cookieStore = await cookies();
  const cookieLang = cookieStore.get("narmada-lang")?.value;
  const lang: Lang = cookieLang === "ne" ? "ne" : "en";
  let initialSiteContent = DEFAULT_SITE_CONTENT;
  try {
    initialSiteContent = await readSiteContent();
  } catch (error) {
    console.error("[site-content] falling back to default public content", error);
  }

  const schema = {
    "@context": "https://schema.org",
    "@type": "FinancialService",
    "@id": `${siteUrl}/#organization`,
    name: siteConfig.name.en,
    alternateName: [siteConfig.name.ne, siteConfig.shortName.en],
    url: siteUrl,
    description,
    telephone: siteConfig.contact.phone,
    email: siteConfig.contact.email,
    logo: `${siteUrl}${siteConfig.logo.src}`,
    image: `${siteUrl}${siteConfig.logo.src}`,
    hasMap: siteConfig.map.link,
    address: {
      "@type": "PostalAddress",
      streetAddress: `${siteConfig.tole}, Ward ${siteConfig.ward}`,
      addressLocality: siteConfig.localLevel,
      addressRegion: "Bagmati Province",
      addressCountry: "NP",
    },
    areaServed: {
      "@type": "AdministrativeArea",
      name: "Chitwan, Bagmati Province, Nepal",
    },
    identifier: [
      {
        "@type": "PropertyValue",
        name: "Registration No.",
        value: siteConfig.registrationNo,
      },
      {
        "@type": "PropertyValue",
        name: "PAN No.",
        value: siteConfig.panNo,
      },
      {
        "@type": "PropertyValue",
        name: "Cooperative Code",
        value: siteConfig.cooperativeCode,
      },
      {
        "@type": "PropertyValue",
        name: "Registration Date",
        value: siteConfig.registrationDate,
      },
    ],
  };

  return (
    <html
      lang={lang}
      className={`${poppins.variable} ${notoSans.variable} ${notoSansDevanagari.variable}`}
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
        />
      </head>
      <body className="min-h-dvh bg-surface text-body">
        <LanguageProvider initialLang={lang}>
          <SiteContentProvider initialContent={initialSiteContent}>
            <RevealObserver />
            <div id="top">
              <Header />
              <main id="main-content">{children}</main>
              <Footer />
              <FloatingActions />
            </div>
          </SiteContentProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
