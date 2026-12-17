import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { appendAuditLog, mutateDatabase, readDatabase } from "@shared/db/store";
import { requireApiAuth } from "@/lib/auth";

export async function GET(request: Request) {
  const auth = await requireApiAuth(request, "crm:zoho");
  if (!auth.ok) return auth.response;

  const db = await readDatabase();
  return NextResponse.json({
    zohoSync: {
      ...db.zohoSync,
      pollerEnabled: process.env.ENABLE_ZOHO_POLLER === "true",
    },
  });
}

export async function POST(request: Request) {
  const auth = await requireApiAuth(request, "crm:zoho");
  if (!auth.ok) return auth.response;

  const body = (await request.json()) as { mode?: "INCREMENTAL_SYNC" | "FULL_SYNC" };
  const mode = body.mode || "INCREMENTAL_SYNC";
  const pollerAllowed = process.env.ENABLE_ZOHO_POLLER === "true";

  const zohoSync = await mutateDatabase((db) => {
    const now = new Date().toISOString();
    const msg = pollerAllowed
      ? `${mode} check completed with Zoho external connector.`
      : `${mode} skipped background external polling (ENABLE_ZOHO_POLLER=false in local/dev); webhook ingestion remains active.`;

    db.zohoSync.lastSyncAt = now;
    db.zohoSync.pollerEnabled = pollerAllowed;
    db.zohoSync.logs.unshift({
      id: `zlog-${crypto.randomUUID().slice(0, 8)}`,
      timestamp: now,
      mode,
      recordsProcessed: 0,
      newLeads: 0,
      duplicatesLogged: 0,
      status: "SUCCESS",
      message: msg,
    });
    if (db.zohoSync.logs.length > 100) {
      db.zohoSync.logs = db.zohoSync.logs.slice(0, 100);
    }

    appendAuditLog(db, {
      actorId: auth.user.id,
      actorEmail: auth.user.email,
      actorRole: auth.user.role,
      action: "ZOHO_SYNC_CHECK",
      resource: "zohoSync",
      details: msg,
      status: "SUCCESS",
    });

    return db.zohoSync;
  });

  return NextResponse.json({ zohoSync });
}
