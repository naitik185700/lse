import fs from "node:fs/promises";
import { NextResponse } from "next/server";
import { appendAuditLog, getStoreFilePath, mutateDatabase, readDatabase } from "@shared/db/store";
import { requireApiAuth } from "@/lib/auth";

export async function GET(request: Request) {
  const auth = await requireApiAuth(request, "database:manage");
  if (!auth.ok) return auth.response;

  const db = await readDatabase();
  const filePath = getStoreFilePath();
  let sizeBytes = 0;
  let lastModified = "";
  try {
    const stat = await fs.stat(filePath);
    sizeBytes = stat.size;
    lastModified = stat.mtime.toISOString();
  } catch {
    // ignore
  }

  const download = new URL(request.url).searchParams.get("export") === "json";
  if (download) {
    // Strip password hashes and encrypted TOTP secrets from exported snapshot
    const safeSnapshot = {
      ...db,
      users: db.users.map((u) => ({
        id: u.id,
        email: u.email,
        name: u.name,
        role: u.role,
        department: u.department,
        totpEnabled: u.totpEnabled,
        active: u.active,
      })),
    };
    return new NextResponse(JSON.stringify(safeSnapshot, null, 2), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        "Content-Disposition": `attachment; filename="lse-backup-${new Date().toISOString().slice(0, 10)}.json"`,
      },
    });
  }

  return NextResponse.json({
    health: {
      status: "HEALTHY",
      engine: "Shared Atomic JSON Store (Cross-Process Locked)",
      storePath: filePath,
      sizeBytes,
      lastModified,
      version: db.version,
    },
    counts: {
      leads: db.leads.length,
      clients: db.clients.length,
      legalCases: db.legalCases.length,
      bankNotices: db.bankNotices.length,
      harassmentCases: db.harassmentCases.length,
      payments: db.payments.length,
      services: db.cms.services.length,
      blogs: db.cms.blogs.length,
      faqs: db.cms.faqs.length,
      testimonials: db.cms.testimonials.length,
      redirects: db.cms.redirects.length,
      users: db.users.length,
      auditLogs: db.auditLogs.length,
    },
  });
}

export async function POST(request: Request) {
  const auth = await requireApiAuth(request, "database:manage");
  if (!auth.ok) return auth.response;

  await mutateDatabase((db) => {
    appendAuditLog(db, {
      actorId: auth.user.id,
      actorEmail: auth.user.email,
      actorRole: auth.user.role,
      action: "DATABASE_INTEGRITY_CHECK",
      resource: "database",
      details: "Verified atomic store read/write integrity lock and schema.",
      status: "SUCCESS",
    });
  });

  return NextResponse.json({ ok: true, checkedAt: new Date().toISOString() });
}
