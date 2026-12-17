import React from "react";
import type { Metadata } from "next";
import ConsultationCta from "@/components/home/ConsultationCta";
import JsonLd from "@/components/seo/JsonLd";
import FaqExplorer from "@/components/faq/FaqExplorer";
import { getCmsData } from "@/lib/cmsData";

export async function generateMetadata(): Promise<Metadata> {
  const cms = await getCmsData();
  return {
    title: `Frequently Asked Questions (FAQs) | ${cms.siteConfig.name}`,
    description:
      "Clear answers to common questions about loan settlement, RBI recovery guidelines, legality, eligibility, and borrower rights across India.",
    alternates: {
      canonical: `${cms.siteConfig.url}/faq`,
    },
  };
}

export default async function FaqPage() {
  const cms = await getCmsData();

  return (
    <div className="bg-white">
      <JsonLd type="faq" siteConfig={cms.siteConfig} faqs={cms.faqs} />
      <FaqExplorer faqs={cms.faqs} siteConfig={cms.siteConfig} />
      <ConsultationCta siteConfig={cms.siteConfig} />
    </div>
  );
}
