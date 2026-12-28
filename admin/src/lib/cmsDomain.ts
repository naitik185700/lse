import { NextResponse } from "next/server";
import { parseStrictSiteDomain } from "@shared/db/store";
import type { SiteDomain } from "@shared/types/domain";

export const ADMIN_DOMAIN_LABELS: Record<SiteDomain, { name: string; host: string; badge: string }> = {
  in: {
    name: "India (.in)",
    host: "loansettlementexpert.in",
    badge: ".IN",
  },
  com: {
    name: "Global (.com)",
    host: "loansettlementexpert.com",
    badge: ".COM",
  },
};

export function resolveAdminApiDomain(
  request: Request,
  explicitValue?: unknown
): { ok: true; domain: SiteDomain } | { ok: false; response: NextResponse } {
  const { searchParams } = new URL(request.url);
  const raw = explicitValue !== undefined && explicitValue !== null ? String(explicitValue) : searchParams.get("domain");

  if (!raw || raw.trim() === "") {
    return { ok: true, domain: "in" };
  }

  const parsed = parseStrictSiteDomain(raw);
  if (!parsed) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: `Invalid site domain "${raw}". Expected "in" or "com".` },
        { status: 400 }
      ),
    };
  }

  return { ok: true, domain: parsed };
}

export function getDomainRevalidationTags(
  domain: SiteDomain,
  inTags: string[] = ["cms", "cms:in", "services", "redirects", "calculator", "seo"]
): string[] {
  if (domain === "com") {
    return ["cms:com", "com"];
  }
  return Array.from(new Set(["cms:in", ...inTags]));
}
