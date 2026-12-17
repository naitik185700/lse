import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { appendAuditLog, mutateDatabase, readDatabase } from "@shared/db/store";
import type { SeoKeyword } from "@shared/types/domain";
import { requireApiAuth } from "@/lib/auth";

export async function GET(request: Request) {
  const auth = await requireApiAuth(request, "seo:read");
  if (!auth.ok) return auth.response;

  const db = await readDatabase();
  return NextResponse.json({
    keywords: db.seoKeywords,
    audits: db.seoAudits,
  });
}

export async function POST(request: Request) {
  const auth = await requireApiAuth(request, "seo:write");
  if (!auth.ok) return auth.response;

  const body = (await request.json()) as Partial<SeoKeyword>;
  if (!body.keyword?.trim()) {
    return NextResponse.json({ error: "Keyword is required." }, { status: 400 });
  }

  const item = await mutateDatabase((db) => {
    const kw: SeoKeyword = {
      id: `kw-${crypto.randomUUID().slice(0, 8)}`,
      keyword: body.keyword!.trim(),
      targetUrl: body.targetUrl?.trim() || "/",
      currentRank: Number(body.currentRank) || 12,
      previousRank: Number(body.previousRank) || 15,
      monthlyVolume: Number(body.monthlyVolume) || 1000,
      searchIntent: body.searchIntent || "COMMERCIAL",
      competitorGapNote: body.competitorGapNote?.trim() || "",
      clicks30d: Number(body.clicks30d) || 0,
      impressions30d: Number(body.impressions30d) || 0,
      updatedAt: new Date().toISOString(),
    };
    db.seoKeywords.unshift(kw);
    appendAuditLog(db, {
      actorId: auth.user.id,
      actorEmail: auth.user.email,
      actorRole: auth.user.role,
      action: "SEO_KEYWORD_ADDED",
      resource: "seo",
      resourceId: kw.id,
      details: `Added target SEO keyword "${kw.keyword}" (${kw.targetUrl}).`,
      status: "SUCCESS",
    });
    return kw;
  });

  return NextResponse.json({ keyword: item }, { status: 201 });
}

export async function DELETE(request: Request) {
  const auth = await requireApiAuth(request, "seo:write");
  if (!auth.ok) return auth.response;

  const id = new URL(request.url).searchParams.get("id") || "";
  const removed = await mutateDatabase((db) => {
    const idx = db.seoKeywords.findIndex((k) => k.id === id);
    if (idx === -1) return false;
    db.seoKeywords.splice(idx, 1);
    return true;
  });
  if (!removed) return NextResponse.json({ error: "Keyword not found." }, { status: 404 });
  return NextResponse.json({ success: true });
}
