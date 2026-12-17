import { NextResponse } from "next/server";
import { appendAuditLog, mutateDatabase, readDatabase } from "@shared/db/store";
import type { WebsiteCmsData } from "@shared/types/domain";
import { requireApiAuth } from "@/lib/auth";
import { triggerPublicRevalidation } from "@/lib/revalidatePublic";

export async function GET(request: Request) {
  const auth = await requireApiAuth(request, "cms:read");
  if (!auth.ok) return auth.response;

  const db = await readDatabase();
  return NextResponse.json({ cms: db.cms });
}

export async function PUT(request: Request) {
  const auth = await requireApiAuth(request, "cms:write");
  if (!auth.ok) return auth.response;

  try {
    const body = (await request.json()) as {
      section?: keyof WebsiteCmsData | "bulk";
      data?: unknown;
      revalidationPaths?: string[];
    };

    if (!body.section || body.data === undefined) {
      return NextResponse.json(
        { error: "section and data are required." },
        { status: 400 }
      );
    }

    const updated = await mutateDatabase((db) => {
      const now = new Date().toISOString();
      if (body.section === "bulk" && typeof body.data === "object" && body.data !== null) {
        db.cms = {
          ...db.cms,
          ...(body.data as Partial<WebsiteCmsData>),
          lastPublishedAt: now,
        };
      } else if (body.section && body.section !== "bulk") {
        (db.cms as unknown as Record<string, unknown>)[body.section] = body.data;
        if (body.section === "services" && Array.isArray(body.data)) {
          // Keep homepageServices titles/images synchronized for matching slugs
          const services = body.data as WebsiteCmsData["services"];
          db.cms.homepageServices = services
            .filter((s) => s.active !== false)
            .map((s) => ({
              slug: s.slug,
              title: s.title,
              image: s.image,
              summary:
                s.sections?.[0]?.paragraphs?.[0] ||
                db.cms.homepageServices.find((hs) => hs.slug === s.slug)?.summary ||
                s.title,
              bullets: s.sections?.[0]?.items?.slice(0, 3) || [],
            }));
        }
        if (body.section === "testimonials" && Array.isArray(body.data)) {
          const allT = body.data as WebsiteCmsData["testimonials"];
          const featured = allT.filter((t) => t.featuredOnHome && t.status !== "DRAFT");
          if (featured.length > 0) {
            db.cms.homepageTestimonials = featured.slice(0, 4);
          }
        }
        db.cms.lastPublishedAt = now;
      }

      appendAuditLog(db, {
        actorId: auth.user.id,
        actorEmail: auth.user.email,
        actorRole: auth.user.role,
        action: "CMS_UPDATED",
        resource: `cms.${String(body.section)}`,
        details: `Updated CMS section ${String(body.section)} and triggered public ISR revalidation.`,
        status: "SUCCESS",
      });

      return db.cms;
    });

    const revalidation = await triggerPublicRevalidation(
      ["cms", "services", "redirects", "calculator", "seo"],
      body.revalidationPaths || []
    );

    return NextResponse.json({ cms: updated, revalidation });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to update CMS.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
