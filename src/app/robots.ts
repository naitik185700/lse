import { MetadataRoute } from "next";
import { getCmsData } from "@/lib/cmsData";

export default async function robots(): Promise<MetadataRoute.Robots> {
  const cms = await getCmsData();
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/api/"],
    },
    sitemap: `${cms.siteConfig.url}/sitemap.xml`,
  };
}
