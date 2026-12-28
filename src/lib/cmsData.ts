import type { WebsiteCmsData } from "@shared/types/domain";
import { getSiteConfig } from "./get-site-config";

/**
 * Domain-aware compatibility wrapper around getSiteConfig().
 * Automatically isolates .in and .com CMS payloads per request host.
 */
export async function getCmsData(): Promise<WebsiteCmsData> {
  const bundle = await getSiteConfig();
  return bundle.cms;
}
