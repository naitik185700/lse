import type { SiteDomain } from "@shared/types/domain";
import { getDomainRevalidationTags } from "./cmsDomain";
import { getPublicSiteUrl, getRevalidationSecret } from "./secrets";

export async function triggerPublicRevalidation(
  tags: string[] = ["cms", "cms:in", "services", "blogs", "redirects", "calculator", "seo"],
  paths: string[] = [],
  domain: SiteDomain = "in"
): Promise<{ revalidated: boolean; status?: number; message?: string }> {
  try {
    const secret = getRevalidationSecret();
    const url = `${getPublicSiteUrl(domain)}/api/revalidate`;
    const scopedTags = getDomainRevalidationTags(domain, tags);
    const res = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-revalidate-secret": secret,
      },
      body: JSON.stringify({ tags: scopedTags, paths }),
      signal: AbortSignal.timeout(4000),
    });

    if (!res.ok) {
      return {
        revalidated: false,
        status: res.status,
        message: `Public revalidation returned HTTP ${res.status}`,
      };
    }
    return { revalidated: true, status: res.status };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to reach public site revalidation endpoint";
    return { revalidated: false, message };
  }
}
