import type { Metadata, Viewport } from "next";
import "./globals.css";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import FloatingActions from "@/components/layout/FloatingActions";
import JsonLd from "@/components/seo/JsonLd";
import { getSiteConfig } from "@/lib/get-site-config";

export const dynamic = "force-dynamic";

export const viewport: Viewport = {
  themeColor: "#0B1B28",
  width: "device-width",
  initialScale: 1,
};

export async function generateMetadata(): Promise<Metadata> {
  const { cms, seo } = await getSiteConfig();
  const cfg = cms.siteConfig;

  return {
    metadataBase: new URL(cfg.url),
    title: {
      default: seo.defaultTitle,
      template: seo.titleTemplate,
    },
    description: seo.defaultDescription,
    keywords: seo.keywords,
    authors: [
      {
        name: seo.authorUrlName || `${cfg.name} Editorial Board`,
        url: `${cfg.url}/editorial-policy`,
      },
      { name: `${cfg.name} Editorial Board`, url: `${cfg.url}/editorial-policy` },
    ],
    creator: `${cfg.name} Legal Advisory Board`,
    publisher: cfg.name,
    other: {
      "article:published_time": seo.publishedIso,
      "article:modified_time": cms.lastPublishedAt || seo.publishedIso,
      publish_date: seo.publishedIso,
      revised: seo.modifiedDisplay,
    },
    robots: {
      index: true,
      follow: true,
    },
    ...(seo.googleSiteVerification
      ? {
          verification: {
            google: seo.googleSiteVerification,
          },
        }
      : {}),
    alternates: {
      canonical: cfg.url,
      types: {
        "text/markdown": [{ url: `${cfg.url}/llms.txt`, title: "LLMs.txt" }],
      },
    },
    openGraph: {
      type: "website",
      locale: seo.locale,
      url: cfg.url,
      title: seo.ogTitle,
      description: seo.ogDescription,
      siteName: cfg.name,
      images: [
        {
          url: seo.ogImage || cfg.logoUrl || "/images/lsa-logo.webp",
          width: 1200,
          height: 630,
          alt: `${cfg.name}`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: seo.twitterTitle,
      description: seo.twitterDescription,
      images: [seo.ogImage || cfg.logoUrl || "/images/lsa-logo.webp"],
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
  const { cms, seo, pageCopy } = await getSiteConfig();

  return (
    <html lang="en" className="scroll-smooth">
      <head>
        <JsonLd type="organization" siteConfig={cms.siteConfig} faqs={cms.faqs} seo={seo} />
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
          copy={pageCopy}
        />
        <main id="main-content" tabIndex={-1} className="flex-1 w-full focus:outline-none">
          {children}
        </main>
        <Footer
          siteConfig={cms.siteConfig}
          footerConfig={cms.footer}
          services={cms.services}
          complianceBadge={pageCopy.footerComplianceBadge}
        />
        <FloatingActions
          siteConfig={cms.siteConfig}
          whatsappGreeting={pageCopy.whatsappGreeting}
        />
      </body>
    </html>
  );
}
