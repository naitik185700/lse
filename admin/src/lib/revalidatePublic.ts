import { getPublicSiteUrl, getRevalidationSecret } from "./secrets";

export async function triggerPublicRevalidation(
  tags: string[] = ["cms", "services", "blogs", "redirects", "calculator", "seo"],
  paths: string[] = []
): Promise<{ revalidated: boolean; status?: number; message?: string }> {
  try {
    const secret = getRevalidationSecret();
    const url = `${getPublicSiteUrl()}/api/revalidate`;
    const res = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-revalidate-secret": secret,
      },
      body: JSON.stringify({ tags, paths }),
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
