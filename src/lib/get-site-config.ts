import { unstable_cache } from "next/cache";
import { getCmsForDomain, readDatabase } from "@shared/db/store";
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
 * Domain-isolated cache for .com live CMS data stored in shared/db/store.ts (db.comCms).
 * Falls back cleanly to initial COM_CONTENT_BUNDLE defaults when unedited, and includes
 * lastPublishedAt in the cache key so code deploys never serve stale .next/cache/fetch-cache.
 */
const getCachedComBundle = unstable_cache(
  async (): Promise<DomainSiteBundle> => {
    const db = await readDatabase();
    const liveComCms: WebsiteCmsData = getCmsForDomain(db, "com");
    return {
      ...COM_CONTENT_BUNDLE,
      cms: liveComCms,
    };
  },
  ["lse-site-bundle", "domain:com", COM_CONTENT_BUNDLE.cms.lastPublishedAt],
  {
    tags: ["cms:com", "com"],
    revalidate: 3600,
  }
);

/**
 * Explicitly fetches configuration for a supplied SiteDomain ("in" | "com")
 * without relying on mutable globals. Safe for automated unit tests too.
 */
export async function getSiteConfigForDomain(
  domain: SiteDomain
): Promise<DomainSiteBundle> {
  if (domain === "com") {
    return getCachedComBundle();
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
