import React from "react";
import { SITE_CONFIG, ALL_FAQS } from "@/data/siteData";
import { IN_CONTENT_BUNDLE } from "@/config/content/in";
import type { DomainSeoMeta, FAQItem, SiteConfig } from "@shared/types/domain";

export default function JsonLd({
  type = "all",
  siteConfig = SITE_CONFIG,
  faqs = ALL_FAQS,
  seo = IN_CONTENT_BUNDLE.seo,
}: {
  type?: "all" | "faq" | "organization";
  siteConfig?: SiteConfig;
  faqs?: FAQItem[];
  seo?: DomainSeoMeta;
}) {
  const organizationSchema: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "FinancialService",
    name: siteConfig.name,
    legalName: siteConfig.legalName,
    url: siteConfig.url,
    logo: `${siteConfig.url}${siteConfig.logoUrl || "/images/lsa-logo.webp"}`,
    image: `${siteConfig.url}${siteConfig.logoUrl || "/images/lsa-logo.webp"}`,
    telephone: siteConfig.phone,
    email: siteConfig.email,
    address: {
      "@type": "PostalAddress",
      addressLocality: seo.jsonLdLocality,
      addressRegion: seo.jsonLdRegion,
      addressCountry: seo.jsonLdCountry,
    },
    ...(seo.jsonLdGeo
      ? {
          geo: {
            "@type": "GeoCoordinates",
            latitude: seo.jsonLdGeo.latitude,
            longitude: seo.jsonLdGeo.longitude,
          },
        }
      : {}),
    priceRange: "$$",
    description: seo.jsonLdDescription,
    areaServed: "IN",
    openingHours: "Mo-Sa 09:30-18:30",
    publishingPrinciples: `${siteConfig.url}/editorial-policy`,
    knowsAbout: seo.jsonLdKnowsAbout,
    ...(seo.jsonLdAggregateRating
      ? {
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: seo.jsonLdAggregateRating.ratingValue,
            reviewCount: seo.jsonLdAggregateRating.reviewCount,
            bestRating: seo.jsonLdAggregateRating.bestRating,
            worstRating: seo.jsonLdAggregateRating.worstRating,
          },
        }
      : {}),
  };

  const webPageSchema: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: seo.defaultTitle,
    url: siteConfig.url,
    datePublished: seo.publishedIso,
    dateModified: siteConfig.url.endsWith(".com") ? seo.publishedIso : "2026-10-30T10:00:00+05:30",
    description: seo.defaultDescription,
    publishingPrinciples: `${siteConfig.url}/editorial-policy`,
    ...(seo.jsonLdAuthor
      ? {
          author: {
            "@type": "Person",
            name: seo.jsonLdAuthor.name,
            jobTitle: seo.jsonLdAuthor.jobTitle,
            description: seo.jsonLdAuthor.description,
          },
          reviewedBy: {
            "@type": "Person",
            name: seo.jsonLdAuthor.name,
            jobTitle: seo.jsonLdAuthor.jobTitle,
            description: seo.jsonLdAuthor.description,
          },
        }
      : {}),
  };

  const websiteSchema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: siteConfig.name,
    url: siteConfig.url,
    potentialAction: {
      "@type": "SearchAction",
      target: `${siteConfig.url}/blog?q={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
  };

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.slice(0, 10).map((f) => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: f.answer,
      },
    })),
  };

  return (
    <>
      {(type === "all" || type === "organization") && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }}
        />
      )}
      {type === "all" && (
        <>
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema) }}
          />
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(webPageSchema) }}
          />
        </>
      )}
      {(type === "all" || type === "faq") && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
        />
      )}
    </>
  );
}
