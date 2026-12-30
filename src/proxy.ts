import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { getCmsForDomain, readDatabase } from "@shared/db/store";
import {
  DEV_DOMAIN_COOKIE_NAME,
  DOMAIN_HEADER_NAME,
  parseSiteDomainValue,
  resolveDomainFromRequestHeaders,
} from "@/config/domains";

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (
    pathname.startsWith("/_next/") ||
    pathname.startsWith("/images/") ||
    pathname === "/favicon.ico"
  ) {
    return NextResponse.next();
  }

  // Strip spoofable internal domain header before computing trusted resolution
  const sanitizedHeaders = new Headers(request.headers);
  sanitizedHeaders.delete(DOMAIN_HEADER_NAME);

  const isDev = process.env.NODE_ENV !== "production";
  const devQueryOverride = isDev ? request.nextUrl.searchParams.get("domain") : null;
  const devCookieOverride = isDev
    ? request.cookies.get(DEV_DOMAIN_COOKIE_NAME)?.value
    : null;

  const resolution = resolveDomainFromRequestHeaders({
    hostHeader: request.headers.get("host"),
    forwardedHostHeader: request.headers.get("x-forwarded-host"),
    devQueryOverride,
    devCookieOverride,
    allowDevOverrides: isDev,
  });

  // Unknown external host in production: fail closed (never leak .in or .com content)
  if (!resolution.domain) {
    return new NextResponse("Unknown or unconfigured host.", {
      status: 421,
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-store",
        "X-Robots-Tag": "noindex, nofollow",
      },
    });
  }

  const domain = resolution.domain;
  sanitizedHeaders.set(DOMAIN_HEADER_NAME, domain);

  // Skip CMS redirects for API/static metadata routes; resolve per-domain redirect rules
  if (
    !pathname.startsWith("/api/") &&
    pathname !== "/sitemap.xml" &&
    pathname !== "/robots.txt" &&
    pathname !== "/llms.txt" &&
    pathname !== "/llms-full.txt"
  ) {
    try {
      const db = await readDatabase();
      const domainCms = getCmsForDomain(db, domain);
      const match = domainCms.redirects.find(
        (r) =>
          r.enabled &&
          r.source.toLowerCase() === pathname.toLowerCase() &&
          r.destination !== pathname
      );
      if (match) {
        const targetUrl = match.destination.startsWith("http")
          ? match.destination
          : new URL(match.destination, request.url);
        return NextResponse.redirect(targetUrl, match.permanent ? 308 : 307);
      }
    } catch {
      // Fallback cleanly if store is initializing
    }
  }

  const response = NextResponse.next({
    request: { headers: sanitizedHeaders },
  });
  response.headers.set("Vary", "Host");

  // Strict search-engine exclusion & private caching for paid-ad landing and confirmation routes
  if (
    pathname === "/lp" ||
    pathname.startsWith("/lp/") ||
    pathname === "/thank-you" ||
    pathname.startsWith("/thank-you/")
  ) {
    response.headers.set("X-Robots-Tag", "noindex, nofollow");
    response.headers.set("Cache-Control", "private, no-store, max-age=0");
  }

  // Convenience domain switch persistence in local dev only
  const explicitDevQuery = isDev ? parseSiteDomainValue(devQueryOverride) : null;
  if (isDev && resolution.isLoopback && explicitDevQuery) {
    response.cookies.set(DEV_DOMAIN_COOKIE_NAME, explicitDevQuery, {
      path: "/",
      sameSite: "lax",
      httpOnly: false,
    });
  }

  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|images/).*)"],
};
