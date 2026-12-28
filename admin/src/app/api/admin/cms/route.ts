import { NextResponse } from "next/server";
import {
  appendAuditLog,
  getCmsForDomain,
  getOrInitCmsForDomain,
  mutateDatabase,
  readDatabase,
} from "@shared/db/store";
import type { SiteDomain, WebsiteCmsData } from "@shared/types/domain";
import { requireApiAuth } from "@/lib/auth";
import { resolveAdminApiDomain } from "@/lib/cmsDomain";
import { triggerPublicRevalidation } from "@/lib/revalidatePublic";

export async function GET(request: Request) {
  const auth = await requireApiAuth(request, "cms:read");
  if (!auth.ok) return auth.response;

  const domainRes = resolveAdminApiDomain(request);
  if (!domainRes.ok) return domainRes.response;

  const db = await readDatabase();
  return NextResponse.json({
    domain: domainRes.domain,
    cms: getCmsForDomain(db, domainRes.domain),
  });
}

export async function PUT(request: Request) {
  const auth = await requireApiAuth(request, "cms:write");
  if (!auth.ok) return auth.response;

  try {
    const body = (await request.json()) as {
      domain?: SiteDomain;
      section?: keyof WebsiteCmsData | "bulk";
      data?: unknown;
      revalidationPaths?: string[];
    };

    const domainRes = resolveAdminApiDomain(request, body.domain);
    if (!domainRes.ok) return domainRes.response;
    const domain = domainRes.domain;

    if (!body.section || body.data === undefined) {
      return NextResponse.json(
        { error: "section and data are required." },
        { status: 400 }
      );
    }

    const updated = await mutateDatabase((db) => {
      const now = new Date().toISOString();
      const targetCms = getOrInitCmsForDomain(db, domain);

      if (body.section === "bulk" && typeof body.data === "object" && body.data !== null) {
        const merged: WebsiteCmsData = {
          ...targetCms,
          ...(body.data as Partial<WebsiteCmsData>),
          lastPublishedAt: now,
        };
        if (domain === "com") {
          db.comCms = merged;
        } else {
          db.cms = merged;
        }
      } else if (body.section && body.section !== "bulk") {
        (targetCms as unknown as Record<string, unknown>)[body.section] = body.data;
        if (body.section === "services" && Array.isArray(body.data)) {
          // Keep homepageServices titles/images synchronized for matching slugs
          const services = body.data as WebsiteCmsData["services"];
          targetCms.homepageServices = services
            .filter((s) => s.active !== false)
            .map((s) => ({
              slug: s.slug,
              title: s.title,
              image: s.image,
              summary:
                s.sections?.[0]?.paragraphs?.[0] ||
                targetCms.homepageServices.find((hs) => hs.slug === s.slug)?.summary ||
                s.title,
              bullets: s.sections?.[0]?.items?.slice(0, 3) || [],
            }));
        }
        if (body.section === "testimonials" && Array.isArray(body.data)) {
          const allT = body.data as WebsiteCmsData["testimonials"];
          const featured = allT.filter((t) => t.featuredOnHome && t.status !== "DRAFT");
          if (featured.length > 0) {
            targetCms.homepageTestimonials = featured.slice(0, 4);
          }
        }
        targetCms.lastPublishedAt = now;
      }

      appendAuditLog(db, {
        actorId: auth.user.id,
        actorEmail: auth.user.email,
        actorRole: auth.user.role,
        action: "CMS_UPDATED",
        resource: `cms.${domain}.${String(body.section)}`,
        details: `[${domain.toUpperCase()}] Updated CMS section ${String(body.section)} and triggered public ISR revalidation.`,
        status: "SUCCESS",
      });

      return getCmsForDomain(db, domain);
    });

    const revalidation = await triggerPublicRevalidation(
      ["cms", "services", "redirects", "calculator", "seo"],
      body.revalidationPaths || [],
      domain
    );

    return NextResponse.json({ domain, cms: updated, revalidation });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to update CMS.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
