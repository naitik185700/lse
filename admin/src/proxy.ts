import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { canAccessRoute } from "@/lib/rbac";
import { SESSION_COOKIE_NAME, verifyActiveSession } from "@/lib/auth";

const isDev = process.env.NODE_ENV === "development";

const CSP_HEADER = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

function applySecurityHeaders(response: NextResponse): NextResponse {
  response.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive, nosnippet");
  response.headers.set("X-Frame-Options", "DENY");
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  response.headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  response.headers.set("Content-Security-Policy", CSP_HEADER);
  return response;
}

export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  if (
    pathname.startsWith("/_next/") ||
    pathname.startsWith("/images/") ||
    pathname === "/favicon.ico"
  ) {
    return NextResponse.next();
  }

  // Strip any spoofed x-user-* headers from incoming client requests
  const sanitizedHeaders = new Headers(request.headers);
  for (const key of Array.from(sanitizedHeaders.keys())) {
    if (key.toLowerCase().startsWith("x-user-")) {
      sanitizedHeaders.delete(key);
    }
  }

  // Public auth, webhook, cron, and signed-file routes handle their own verification
  if (
    pathname.startsWith("/api/auth/") ||
    pathname.startsWith("/api/webhooks/") ||
    pathname.startsWith("/api/cron/") ||
    pathname.startsWith("/api/files/")
  ) {
    return applySecurityHeaders(
      NextResponse.next({ request: { headers: sanitizedHeaders } })
    );
  }

  const sessionToken = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  const active = await verifyActiveSession(sessionToken);

  // Enforce session & RBAC on all /api/admin/*, /api/crm/*, /api/v1/* endpoints
  if (
    pathname.startsWith("/api/admin/") ||
    pathname.startsWith("/api/crm/") ||
    pathname.startsWith("/api/v1/")
  ) {
    if (!active) {
      return applySecurityHeaders(
        NextResponse.json(
          { error: "Unauthorized: valid authenticated session required." },
          { status: 401 }
        )
      );
    }
    return applySecurityHeaders(
      NextResponse.next({ request: { headers: sanitizedHeaders } })
    );
  }

  // Login route
  if (pathname === "/login") {
    if (active) {
      return applySecurityHeaders(
        NextResponse.redirect(new URL("/dashboard", request.url))
      );
    }
    return applySecurityHeaders(
      NextResponse.next({ request: { headers: sanitizedHeaders } })
    );
  }

  // Root or /dashboard/* protection
  if (pathname === "/" || pathname.startsWith("/dashboard")) {
    if (!active) {
      const loginUrl = new URL("/login", request.url);
      if (pathname !== "/") {
        loginUrl.searchParams.set("redirect", `${pathname}${search}`);
      }
      return applySecurityHeaders(NextResponse.redirect(loginUrl));
    }

    if (pathname === "/") {
      return applySecurityHeaders(
        NextResponse.redirect(new URL("/dashboard", request.url))
      );
    }

    if (!canAccessRoute(active.user.role, pathname)) {
      return applySecurityHeaders(
        NextResponse.redirect(new URL("/dashboard?error=forbidden", request.url))
      );
    }
  }

  return applySecurityHeaders(
    NextResponse.next({ request: { headers: sanitizedHeaders } })
  );
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|images/).*)"],
};
