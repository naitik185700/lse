import { cookies, headers } from "next/headers";
import type { SiteDomain } from "@shared/types/domain";
import {
  DEV_DOMAIN_COOKIE_NAME,
  DOMAIN_HEADER_NAME,
  resolveDomainFromRequestHeaders,
} from "@/config/domains";

/**
 * Resolves the active SiteDomain ("in" | "com") strictly on the server
 * using incoming request headers (forcing request-time dynamic rendering
 * so Next.js never serves cached/static HTML across domains).
 */
export async function getSiteDomain(): Promise<SiteDomain> {
  const hdrs = await headers();
  const cookieStore = await cookies();

  const resolution = resolveDomainFromRequestHeaders({
    hostHeader: hdrs.get("host"),
    forwardedHostHeader: hdrs.get("x-forwarded-host"),
    trustedProxyDomainHeader: hdrs.get(DOMAIN_HEADER_NAME),
    devCookieOverride: cookieStore.get(DEV_DOMAIN_COOKIE_NAME)?.value,
  });

  if (!resolution.domain) {
    throw new Error(
      `Unsupported hostname "${resolution.normalizedHost || "unknown"}" rejected for multi-domain isolation.`
    );
  }

  return resolution.domain;
}
