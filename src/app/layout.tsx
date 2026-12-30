import type { Metadata, Viewport } from "next";
import "./globals.css";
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

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="scroll-smooth">
      <head>
        <link rel="alternate" type="text/markdown" href="/llms.txt" title="LLMs.txt" />
        <link
          rel="help"
          type="text/markdown"
          href="/llms.txt"
          title="AI Documentation & Discoverability Guide"
        />
      </head>
      <body className="min-h-screen flex flex-col bg-white text-[#263443] font-sans antialiased selection:bg-[#B69A6A]/20 selection:text-[#0B1B28]">
        {children}
      </body>
    </html>
  );
}
