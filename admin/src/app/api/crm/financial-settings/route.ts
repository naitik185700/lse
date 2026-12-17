import { NextResponse } from "next/server";
import { appendAuditLog, mutateDatabase, readDatabase } from "@shared/db/store";
import type { FinancialSettings } from "@shared/types/domain";
import { requireApiAuth } from "@/lib/auth";

export async function GET(request: Request) {
  const auth = await requireApiAuth(request, "crm:financial_settings");
  if (!auth.ok) return auth.response;

  const db = await readDatabase();
  return NextResponse.json({ settings: db.financialSettings });
}

export async function PUT(request: Request) {
  const auth = await requireApiAuth(request, "crm:financial_settings");
  if (!auth.ok) return auth.response;

  const body = (await request.json()) as Partial<FinancialSettings>;
  const settings = await mutateDatabase((db) => {
    db.financialSettings = {
      ...db.financialSettings,
      ...body,
    };
    appendAuditLog(db, {
      actorId: auth.user.id,
      actorEmail: auth.user.email,
      actorRole: auth.user.role,
      action: "FINANCIAL_SETTINGS_UPDATED",
      resource: "financialSettings",
      details: `Updated financial rules (GST=${db.financialSettings.gstPercent}%, WaiverBaseline=${db.financialSettings.baselineSettlementWaiverRate}).`,
      status: "SUCCESS",
    });
    return db.financialSettings;
  });

  return NextResponse.json({ settings });
}
