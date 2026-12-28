import React from "react";
import type { Metadata } from "next";
import ConsultationCta from "@/components/home/ConsultationCta";
import JsonLd from "@/components/seo/JsonLd";
import FaqExplorer from "@/components/faq/FaqExplorer";
import { getSiteConfig } from "@/lib/get-site-config";

export async function generateMetadata(): Promise<Metadata> {
  const { cms, pageCopy } = await getSiteConfig();
  return {
    title: pageCopy.faqPage.metaTitle,
    description: pageCopy.faqPage.metaDescription,
    alternates: {
      canonical: `${cms.siteConfig.url}/faq`,
    },
    openGraph: {
      title: pageCopy.faqPage.metaTitle,
      description: pageCopy.faqPage.metaDescription,
      url: `${cms.siteConfig.url}/faq`,
    },
  };
}

export default async function FaqPage() {
  const { cms, seo, pageCopy } = await getSiteConfig();

  return (
    <div className="bg-white">
      <JsonLd type="faq" siteConfig={cms.siteConfig} faqs={cms.faqs} seo={seo} />
      <FaqExplorer
        faqs={cms.faqs}
        siteConfig={cms.siteConfig}
        copy={pageCopy.faqPage}
      />
      <ConsultationCta siteConfig={cms.siteConfig} copy={pageCopy.ctaCopy} />
    </div>
  );
}
