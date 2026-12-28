import { MetadataRoute } from "next";
import { getSiteConfig } from "@/lib/get-site-config";

export const dynamic = "force-dynamic";

export default async function robots(): Promise<MetadataRoute.Robots> {
  const { cms } = await getSiteConfig();
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/api/"],
    },
    sitemap: `${cms.siteConfig.url}/sitemap.xml`,
  };
}
