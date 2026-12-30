import { MetadataRoute } from "next";
import { getSiteConfig } from "@/lib/get-site-config";

export const dynamic = "force-dynamic";

function parseSafeDate(value: string | undefined, fallback: Date): Date {
  if (!value) return fallback;
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? fallback : parsed;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { cms } = await getSiteConfig();
  const baseUrl = cms.siteConfig.url;
  const siteUpdated = parseSafeDate(cms.lastPublishedAt, new Date("2026-12-30T00:00:00.000Z"));
  const hasPublishedTestimonials = cms.testimonials.some((t) => t.status !== "DRAFT");

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: baseUrl, lastModified: siteUpdated, changeFrequency: "weekly", priority: 1.0 },
    { url: `${baseUrl}/about`, lastModified: siteUpdated, changeFrequency: "monthly", priority: 0.8 },
    { url: `${baseUrl}/services`, lastModified: siteUpdated, changeFrequency: "weekly", priority: 0.9 },
    ...(hasPublishedTestimonials
      ? [{ url: `${baseUrl}/testimonials`, lastModified: siteUpdated, changeFrequency: "monthly" as const, priority: 0.8 }]
      : []),
    { url: `${baseUrl}/faq`, lastModified: siteUpdated, changeFrequency: "monthly", priority: 0.8 },
    { url: `${baseUrl}/blog`, lastModified: siteUpdated, changeFrequency: "weekly", priority: 0.85 },
    { url: `${baseUrl}/join-our-team`, lastModified: siteUpdated, changeFrequency: "monthly", priority: 0.6 },
    { url: `${baseUrl}/contact`, lastModified: siteUpdated, changeFrequency: "monthly", priority: 0.9 },
    { url: `${baseUrl}/terms-and-conditions`, lastModified: siteUpdated, changeFrequency: "yearly", priority: 0.4 },
    { url: `${baseUrl}/privacy-policy`, lastModified: siteUpdated, changeFrequency: "yearly", priority: 0.4 },
    { url: `${baseUrl}/editorial-policy`, lastModified: siteUpdated, changeFrequency: "monthly", priority: 0.6 },
  ];

  const serviceRoutes: MetadataRoute.Sitemap = cms.services
    .filter((s) => s.active !== false)
    .map((s) => ({
      url: `${baseUrl}/services/${s.slug}`,
      lastModified: parseSafeDate(s.updatedAt, siteUpdated),
      changeFrequency: "weekly",
      priority: 0.85,
    }));

  const blogRoutes: MetadataRoute.Sitemap = cms.blogs
    .filter((b) => !b.status || b.status === "PUBLISHED")
    .map((b) => ({
      url: `${baseUrl}/blog/${b.slug}`,
      lastModified: parseSafeDate(b.updatedAt || b.date, siteUpdated),
      changeFrequency: "monthly",
      priority: 0.75,
    }));

  return [...staticRoutes, ...serviceRoutes, ...blogRoutes];
}
