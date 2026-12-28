import { unstable_cache } from "next/cache";
import { readDatabase } from "@shared/db/store";
import type { DomainSiteBundle, SiteDomain, WebsiteCmsData } from "@shared/types/domain";
import { COM_CONTENT_BUNDLE } from "@/config/content/com";
import { IN_CONTENT_BUNDLE } from "@/config/content/in";
import { getSiteDomain } from "./get-site-domain";

/**
 * Domain-isolated cache for .in live CMS data stored in shared/db/store.ts.
 * Keys strictly include "in" so .com never shares or pollutes .in cache entries.
 */
const getCachedInBundle = unstable_cache(
  async (): Promise<DomainSiteBundle> => {
    const db = await readDatabase();
    const liveCms: WebsiteCmsData = db.cms;
    return {
      ...IN_CONTENT_BUNDLE,
      cms: liveCms,
    };
  },
  ["lse-site-bundle", "domain:in"],
  {
    tags: ["cms", "cms:in", "services", "blogs", "redirects", "calculator", "seo"],
    revalidate: 3600,
  }
);

/**
 * Explicitly fetches configuration for a supplied SiteDomain ("in" | "com")
 * without relying on mutable globals. Safe for automated unit tests too.
 *
 * .com configuration is a static in-memory module constant so code updates
 * take effect immediately across rebuilds without stale .next/cache/fetch-cache
 * entries or cross-domain contamination.
 */
export async function getSiteConfigForDomain(
  domain: SiteDomain
): Promise<DomainSiteBundle> {
  if (domain === "com") {
    return COM_CONTENT_BUNDLE;
  }
  return getCachedInBundle();
}

/**
 * Resolves active request hostname on the server, then fetches that domain's
 * isolated configuration bundle before rendering.
 */
export async function getSiteConfig(): Promise<DomainSiteBundle> {
  const domain = await getSiteDomain();
  return getSiteConfigForDomain(domain);
}
