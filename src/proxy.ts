import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { readDatabase } from "@shared/db/store";

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (
    pathname.startsWith("/api/") ||
    pathname.startsWith("/_next/") ||
    pathname.startsWith("/images/") ||
    pathname === "/favicon.ico"
  ) {
    return NextResponse.next();
  }

  try {
    const db = await readDatabase();
    const match = db.cms.redirects.find(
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

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|images/).*)"],
};
