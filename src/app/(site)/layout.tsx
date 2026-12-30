import React from "react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import FloatingActions from "@/components/layout/FloatingActions";
import JsonLd from "@/components/seo/JsonLd";
import { getSiteConfig } from "@/lib/get-site-config";

export default async function SiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { cms, seo, pageCopy } = await getSiteConfig();

  return (
    <>
      <JsonLd
        type="organization"
        siteConfig={cms.siteConfig}
        faqs={cms.faqs}
        seo={seo}
      />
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
    </>
  );
}
