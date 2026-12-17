import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { appendAuditLog, mutateDatabase } from "@shared/db/store";
import type { SeoAuditReport } from "@shared/types/domain";
import { requireApiAuth } from "@/lib/auth";
import { getCronSecret } from "@/lib/secrets";

function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

async function runDailySeoAudit(triggeredBy: string): Promise<SeoAuditReport> {
  return mutateDatabase((db) => {
    const missingServiceMetas = db.cms.services.filter(
      (s) => s.active !== false && !s.metaDescription?.trim()
    );
    const missingBlogMetas = db.cms.blogs.filter(
      (b) => (!b.status || b.status === "PUBLISHED") && !b.description?.trim()
    );

    const missingCount = missingServiceMetas.length + missingBlogMetas.length;
    const publishedBlogs = db.cms.blogs.filter((b) => !b.status || b.status === "PUBLISHED").length;
    const activeServices = db.cms.services.filter((s) => s.active !== false).length;
    const indexedPages = 11 + activeServices + publishedBlogs;

    const score = Math.max(60, 100 - missingCount * 4);
    const findings: string[] = [
      `Audited ${indexedPages} indexable URLs (11 core, ${activeServices} services, ${publishedBlogs} published blogs).`,
      missingCount === 0
        ? "All active service and blog pages have meta descriptions."
        : `${missingCount} page(s) missing meta descriptions: ${missingServiceMetas.map((s) => s.slug).join(", ")}.`,
      `Active 301/302 redirect rules: ${db.cms.redirects.filter((r) => r.enabled).length}.`,
    ];

    const report: SeoAuditReport = {
      id: `audit-seo-${crypto.randomUUID().slice(0, 8)}`,
      runAt: new Date().toISOString(),
      triggeredBy,
      overallScore: score,
      indexedPages,
      missingMetaDescriptions: missingCount,
      brokenLinks: 0,
      findings,
    };

    db.seoAudits.unshift(report);
    if (db.seoAudits.length > 60) db.seoAudits = db.seoAudits.slice(0, 60);

    appendAuditLog(db, {
      actorId: triggeredBy,
      actorEmail: triggeredBy.includes("@") ? triggeredBy : "cron@loansettlementexpert.in",
      actorRole: triggeredBy.includes("@") ? "ADMIN" : "SYSTEM",
      action: "SEO_DAILY_AUDIT_RUN",
      resource: "seo",
      resourceId: report.id,
      details: `Completed SEO daily audit: score=${report.overallScore}/100, pages=${report.indexedPages}.`,
      status: "SUCCESS",
    });

    return report;
  });
}

async function authorizeCronOrAdmin(request: Request): Promise<string | NextResponse> {
  const authHeader = request.headers.get("authorization") || "";
  if (authHeader.startsWith("Bearer ")) {
    const token = authHeader.slice(7).trim();
    let expected: string;
    try {
      expected = getCronSecret();
    } catch {
      return NextResponse.json({ error: "CRON_SECRET not configured." }, { status: 500 });
    }
    if (!safeEqual(token, expected)) {
      return NextResponse.json({ error: "Invalid cron secret." }, { status: 401 });
    }
    return "DAILY_CRON";
  }

  const adminAuth = await requireApiAuth(request, "seo:write");
  if (!adminAuth.ok) return adminAuth.response;
  return adminAuth.user.email;
}

export async function GET(request: Request) {
  const authResult = await authorizeCronOrAdmin(request);
  if (authResult instanceof NextResponse) return authResult;
  const report = await runDailySeoAudit(authResult);
  return NextResponse.json({ report });
}

export async function POST(request: Request) {
  const authResult = await authorizeCronOrAdmin(request);
  if (authResult instanceof NextResponse) return authResult;
  const report = await runDailySeoAudit(authResult);
  return NextResponse.json({ report });
}
