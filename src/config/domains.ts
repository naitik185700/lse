import type { SiteDomain } from "@shared/types/domain";

export const DOMAIN_HEADER_NAME = "x-lse-site-domain";
export const DEV_DOMAIN_COOKIE_NAME = "lse_dev_domain";

export interface DomainDescriptor {
  key: SiteDomain;
  primaryHostname: string;
  canonicalOrigin: string;
  allowedHosts: readonly string[];
}

export const DOMAIN_REGISTRY: Record<SiteDomain, DomainDescriptor> = {
  in: {
    key: "in",
    primaryHostname: "loansettlementexpert.in",
    canonicalOrigin: "https://loansettlementexpert.in",
    allowedHosts: [
      "loansettlementexpert.in",
      "www.loansettlementexpert.in",
    ],
  },
  com: {
    key: "com",
    primaryHostname: "loansettlementexpert.com",
    canonicalOrigin: "https://loansettlementexpert.com",
    allowedHosts: [
      "loansettlementexpert.com",
      "www.loansettlementexpert.com",
    ],
  },
};

const LOOPBACK_HOSTS = new Set(["localhost", "127.0.0.1", "::1", "[::1]"]);

/**
 * Strips protocol, port, whitespace, and trailing dot, returning lowercase hostname.
 */
export function normalizeHostname(rawHost: string | null | undefined): string {
  if (!rawHost) return "";
  const firstEntry = rawHost.split(",")[0]?.trim() || "";
  if (!firstEntry) return "";

  const withoutProtocol = firstEntry.replace(/^https?:\/\//i, "");
  const hostOnly = withoutProtocol.split("/")[0] || "";

  // Handle IPv6 bracketed hosts like [::1]:3000
  if (hostOnly.startsWith("[")) {
    const closeIdx = hostOnly.indexOf("]");
    if (closeIdx !== -1) {
      return hostOnly.slice(0, closeIdx + 1).toLowerCase();
    }
  }

  return hostOnly.replace(/\.$/, "").replace(/:\d+$/, "").replace(/\.$/, "").toLowerCase();
}

export function isLoopbackHostname(hostname: string): boolean {
  const normalized = normalizeHostname(hostname);
  if (!normalized) return false;
  if (LOOPBACK_HOSTS.has(normalized)) return true;
  // Local LAN testing (e.g. 192.168.x.x shown in Next dev output)
  return /^192\.168\.\d+\.\d+$/.test(normalized);
}

/**
 * Maps an incoming normalized hostname strictly against the allowlist.
 * Returns null for unrecognized external hosts to prevent accidental cross-brand rendering.
 */
export function resolveSiteDomainFromHost(
  rawHost: string | null | undefined
): SiteDomain | null {
  const hostname = normalizeHostname(rawHost);
  if (!hostname) return null;

  for (const descriptor of Object.values(DOMAIN_REGISTRY)) {
    if (descriptor.allowedHosts.includes(hostname)) {
      return descriptor.key;
    }
  }

  return null;
}

export function parseSiteDomainValue(value: string | null | undefined): SiteDomain | null {
  if (!value) return null;
  const trimmed = value.trim().toLowerCase();
  if (trimmed === "in" || trimmed === "com") return trimmed;
  return null;
}

export interface HostResolutionResult {
  domain: SiteDomain | null;
  normalizedHost: string;
  isLoopback: boolean;
}

/**
 * Resolves the active SiteDomain cleanly using validated reverse-proxy headers
 * and strict hostname allowlisting. Unrecognized external hosts fail closed (domain = null).
 */
export function resolveDomainFromRequestHeaders(params: {
  hostHeader: string | null;
  forwardedHostHeader?: string | null;
  trustedProxyDomainHeader?: string | null;
  devQueryOverride?: string | null;
  devCookieOverride?: string | null;
  allowDevOverrides?: boolean;
}): HostResolutionResult {
  const allowOverrides =
    Boolean(params.allowDevOverrides) || process.env.NODE_ENV !== "production";

  // 1. In production, prefer Nginx-set `Host` over spoofable client headers
  const primaryHost = normalizeHostname(params.hostHeader);
  const directMatch = resolveSiteDomainFromHost(primaryHost);
  if (directMatch) {
    return { domain: directMatch, normalizedHost: primaryHost, isLoopback: false };
  }

  // 2. If reverse proxy only passed loopback on `Host`, check allowlisted forwarded host
  //    if trusted proxy mode is enabled (or in non-prod testing)
  const loopback = isLoopbackHostname(primaryHost);
  if (loopback) {
    if (allowOverrides) {
      const queryDomain = parseSiteDomainValue(params.devQueryOverride);
      if (queryDomain) {
        return { domain: queryDomain, normalizedHost: primaryHost, isLoopback: true };
      }
      const cookieDomain = parseSiteDomainValue(params.devCookieOverride);
      if (cookieDomain) {
        return { domain: cookieDomain, normalizedHost: primaryHost, isLoopback: true };
      }
    }

    const forwardedMatch = resolveSiteDomainFromHost(params.forwardedHostHeader);
    if (forwardedMatch) {
      return { domain: forwardedMatch, normalizedHost: primaryHost, isLoopback: true };
    }

    // Internal loopback health checks (e.g. curl http://127.0.0.1:3005) default safely to .in
    const envDefault = parseSiteDomainValue(process.env.DEFAULT_SITE_DOMAIN) || "in";
    return { domain: envDefault, normalizedHost: primaryHost, isLoopback: true };
  }

  // 3. Fallback only if proxy explicitly validated internal header via proxy.ts
  const proxyVerified = parseSiteDomainValue(params.trustedProxyDomainHeader);
  if (proxyVerified) {
    return { domain: proxyVerified, normalizedHost: primaryHost, isLoopback: false };
  }

  // Unrecognized external host: fail closed (never display .in content on an unknown host)
  return { domain: null, normalizedHost: primaryHost, isLoopback: false };
}

export function getCanonicalOrigin(domain: SiteDomain): string {
  return DOMAIN_REGISTRY[domain].canonicalOrigin;
}
