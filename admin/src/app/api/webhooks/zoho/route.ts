import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { createOrMergeLead, mutateDatabase, parseAdminDomain } from "@shared/db/store";
import type { SiteDomain } from "@shared/types/domain";
import { getZohoWebhookSecret } from "@/lib/secrets";

function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export async function POST(request: Request) {
  let expectedSecret: string;
  try {
    expectedSecret = getZohoWebhookSecret();
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Webhook secret unavailable.";
    return NextResponse.json({ error: message }, { status: 500 });
  }

  const providedSecret =
    request.headers.get("x-zoho-webhook-secret") ||
    request.headers.get("x-webhook-secret") ||
    "";

  if (!providedSecret || !safeEqual(providedSecret, expectedSecret)) {
    return NextResponse.json({ error: "Unauthorized webhook signature." }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const body = (await request.json()) as {
      domain?: SiteDomain;
      fullName?: string;
      name?: string;
      phone?: string;
      mobile?: string;
      email?: string;
      loanType?: string;
      debtAmount?: string;
      city?: string;
      message?: string;
    };

    const domain = parseAdminDomain(body.domain || searchParams.get("domain"));
    const fullName = (body.fullName || body.name || "").trim();
    const phone = (body.phone || body.mobile || "").trim();
    if (!fullName || !phone) {
      return NextResponse.json(
        { error: "fullName and phone are required in webhook payload." },
        { status: 400 }
      );
    }

    const { lead, isDuplicate } = await createOrMergeLead({
      domain,
      fullName,
      phone,
      email: body.email,
      loanType: body.loanType,
      debtAmount: body.debtAmount,
      city: body.city,
      message: body.message,
      source: "ZOHO_FORM",
      actorId: "zoho-webhook",
      actorEmail:
        domain === "com" ? "zoho@loansettlementexpert.com" : "zoho@loansettlementexpert.in",
      actorRole: "WEBHOOK",
    });

    await mutateDatabase((db) => {
      const now = new Date().toISOString();
      db.zohoSync.lastSyncAt = now;
      db.zohoSync.totalIngested += 1;
      db.zohoSync.logs.unshift({
        id: `zlog-${crypto.randomUUID().slice(0, 8)}`,
        timestamp: now,
        mode: "WEBHOOK",
        recordsProcessed: 1,
        newLeads: isDuplicate ? 0 : 1,
        duplicatesLogged: isDuplicate ? 1 : 0,
        status: "SUCCESS",
        message: isDuplicate
          ? `[${domain.toUpperCase()}] Merged duplicate Zoho lead for ${lead.fullName} without altering active assignment.`
          : `[${domain.toUpperCase()}] Ingested new Zoho lead ${lead.fullName}.`,
      });
    });

    return NextResponse.json({ success: true, domain, leadId: lead.id, isDuplicate });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to process Zoho webhook.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
