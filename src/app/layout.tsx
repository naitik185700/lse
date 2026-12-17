import type { Metadata, Viewport } from "next";
import "./globals.css";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import FloatingActions from "@/components/layout/FloatingActions";
import JsonLd from "@/components/seo/JsonLd";
import { getCmsData } from "@/lib/cmsData";

export const viewport: Viewport = {
  themeColor: "#0B1B28",
  width: "device-width",
  initialScale: 1,
};

export async function generateMetadata(): Promise<Metadata> {
  const cms = await getCmsData();
  const cfg = cms.siteConfig;

  return {
    metadataBase: new URL(cfg.url),
    title: {
      default: `${cfg.name} | Debt & Loan Settlement Services in India`,
      template: `%s | ${cfg.name}`,
    },
    description:
      "Professional debt & loan settlement in India. Stop bank harassment, resolve dues legally, and become debt-free. Request a free case review today.",
    keywords: [
      "Loan Settlement Expert",
      "Loan Settlement",
      "Credit Card Settlement",
      "Loan Settlement Agency",
      "Loan Settlement Process",
      "Personal Loan Settlement",
      "Loan Settlement Company",
      "Debt Settlement",
      "Debt Settlement Lawyer",
      "Debt Settlement Company",
      "Credit Score",
      "Loan Settlement Lawyer",
      "Settle Loans",
      "Settle Loan",
      "Anti Harassment Support",
    ],
    authors: [
      { name: "Adv. Rajesh Verma, Senior Legal Debt Specialist", url: `${cfg.url}/editorial-policy` },
      { name: `${cfg.name} Editorial Board`, url: `${cfg.url}/editorial-policy` },
    ],
    creator: `${cfg.name} Legal Advisory Board`,
    publisher: cfg.name,
    other: {
      "article:published_time": "2026-01-15T09:00:00+05:30",
      "article:modified_time": cms.lastPublishedAt || "2026-10-30T10:00:00+05:30",
      "publish_date": "2026-01-15T09:00:00+05:30",
      "revised": "Friday, October 30, 2026",
    },
    robots: {
      index: true,
      follow: true,
    },
    verification: {
      google: "google4e9d7969e7568ee2",
    },
    alternates: {
      canonical: cfg.url,
      types: {
        "text/markdown": [{ url: `${cfg.url}/llms.txt`, title: "LLMs.txt" }],
      },
    },
    openGraph: {
      type: "website",
      locale: "en_IN",
      url: cfg.url,
      title: `${cfg.name} | Settle Loans & Become Debt Free`,
      description:
        "Settle bank debts and credit cards legally across India. Stop harassment and resolve dues with confidential advisory. Get a free consultation.",
      siteName: cfg.name,
      images: [
        {
          url: cfg.logoUrl || "/images/lsa-logo.webp",
          width: 1200,
          height: 630,
          alt: `${cfg.name} Logo`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${cfg.name} | Professional Debt Relief Services`,
      description:
        "Get expert help to settle personal loans and credit card debt. Legal, transparent, and effective loan settlement solutions in India.",
      images: [cfg.logoUrl || "/images/lsa-logo.webp"],
    },
    icons: {
      icon: cfg.logoUrl || "/images/lsa-logo.webp",
      apple: cfg.logoUrl || "/images/lsa-logo.webp",
    },
  };
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const cms = await getCmsData();

  return (
    <html lang="en" className="scroll-smooth">
      <head>
        <JsonLd type="organization" siteConfig={cms.siteConfig} faqs={cms.faqs} />
        <link rel="alternate" type="text/markdown" href="/llms.txt" title="LLMs.txt" />
        <link
          rel="help"
          type="text/markdown"
          href="/llms.txt"
          title="AI Documentation & Discoverability Guide"
        />
      </head>
      <body className="min-h-screen flex flex-col bg-white text-[#263443] font-sans antialiased selection:bg-[#B69A6A]/20 selection:text-[#0B1B28]">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2.5 focus:bg-[#142B3B] focus:text-white focus:rounded-md focus:shadow-lg focus:outline-none focus:ring-2 focus:ring-[#B69A6A] font-semibold text-sm"
        >
          Skip to main content
        </a>
        <Header
          siteConfig={cms.siteConfig}
          navigation={cms.navigation}
          services={cms.services}
        />
        <main id="main-content" tabIndex={-1} className="flex-1 w-full focus:outline-none">
          {children}
        </main>
        <Footer
          siteConfig={cms.siteConfig}
          footerConfig={cms.footer}
          services={cms.services}
        />
        <FloatingActions />
      </body>
    </html>
  );
}
