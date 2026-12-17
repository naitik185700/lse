import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { appendAuditLog, mutateDatabase } from "@shared/db/store";
import { calculateSettlementEstimate } from "@shared/domain/settlement";
import type { LeadStatus } from "@shared/types/domain";
import { requireApiAuth } from "@/lib/auth";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function PATCH(request: Request, context: RouteContext) {
  const auth = await requireApiAuth(request, "leads:write");
  if (!auth.ok) return auth.response;

  const { id } = await context.params;

  try {
    const body = (await request.json()) as {
      status?: LeadStatus;
      assignedToId?: string;
      registrationFeePaid?: number;
      registrationFeeStatus?: "PENDING" | "PARTIAL" | "PAID" | "WAIVED";
      convertToClient?: boolean;
      lenderName?: string;
    };

    if (body.assignedToId !== undefined) {
      const assignCheck = await requireApiAuth(request, "leads:assign");
      if (!assignCheck.ok) return assignCheck.response;
    }

    const updated = await mutateDatabase((db) => {
      const lead = db.leads.find((l) => l.id === id);
      if (!lead) return null;
      const now = new Date().toISOString();

      if (body.status) {
        lead.status = body.status;
      }

      if (body.assignedToId !== undefined) {
        const previousId = lead.assignedToId;
        if (previousId && previousId !== body.assignedToId) {
          const prevEmp = db.employees.find((e) => e.id === previousId);
          if (prevEmp && prevEmp.activeAssignedLeads > 0) {
            prevEmp.activeAssignedLeads -= 1;
          }
        }
        if (body.assignedToId === "") {
          lead.assignedToId = undefined;
          lead.assignedToName = undefined;
        } else {
          const emp = db.employees.find((e) => e.id === body.assignedToId);
          if (emp) {
            if (previousId !== emp.id) emp.activeAssignedLeads += 1;
            lead.assignedToId = emp.id;
            lead.assignedToName = emp.name;
          }
        }
      }

      if (body.registrationFeePaid !== undefined) {
        lead.registrationFeePaid = Math.max(0, Number(body.registrationFeePaid) || 0);
      }
      if (body.registrationFeeStatus) {
        lead.registrationFeeStatus = body.registrationFeeStatus;
      }

      let createdClient = null;
      if (body.convertToClient) {
        const existingClient = db.clients.find((c) => c.leadId === lead.id);
        if (!existingClient) {
          const est = calculateSettlementEstimate(
            0,
            lead.debtAmountNumeric || 300000,
            12,
            db.financialSettings.baselineSettlementWaiverRate
          );
          createdClient = {
            id: `client-${crypto.randomUUID().slice(0, 8)}`,
            leadId: lead.id,
            clientCode: `LSE-2026-${String(db.clients.length + 101).padStart(4, "0")}`,
            fullName: lead.fullName,
            phone: lead.phoneNormalized || lead.phone,
            email: lead.email,
            city: lead.city || "India",
            assignedAdvisorId: lead.assignedToId,
            assignedAdvisorName: lead.assignedToName || "Adv. Rajesh Verma",
            totalDebt: lead.debtAmountNumeric || 300000,
            estimatedSettlement: est.settlementAmount,
            status: "ACTIVE" as const,
            loanAccounts: [
              {
                id: `loan-${crypto.randomUUID().slice(0, 6)}`,
                lenderName: body.lenderName?.trim() || "Primary Lender",
                loanType: lead.loanType,
                accountNumberMasked: "XXXX-0001",
                principalOutstanding: Math.round((lead.debtAmountNumeric || 300000) * 0.8),
                totalOutstanding: lead.debtAmountNumeric || 300000,
                missedEmis: 3,
                npaStatus: "SMA_2" as const,
                targetSettlementAmount: est.settlementAmount,
                status: "ACTIVE" as const,
              },
            ],
            onboardedAt: now,
            updatedAt: now,
          };
          db.clients.unshift(createdClient);
          lead.status = "ONBOARDED";
        } else {
          createdClient = existingClient;
        }
      }

      lead.updatedAt = now;
      appendAuditLog(db, {
        actorId: auth.user.id,
        actorEmail: auth.user.email,
        actorRole: auth.user.role,
        action: body.convertToClient ? "LEAD_CONVERTED_TO_CLIENT" : "LEAD_UPDATED",
        resource: "lead",
        resourceId: lead.id,
        details: `Updated lead ${lead.fullName} (status=${lead.status}, assignee=${lead.assignedToName || "Unassigned"}).`,
        status: "SUCCESS",
      });

      return { lead, createdClient };
    });

    if (!updated) {
      return NextResponse.json({ error: "Lead not found." }, { status: 404 });
    }
    return NextResponse.json(updated);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to update lead.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(request: Request, context: RouteContext) {
  const auth = await requireApiAuth(request, "leads:assign");
  if (!auth.ok) return auth.response;

  const { id } = await context.params;

  const deleted = await mutateDatabase((db) => {
    const idx = db.leads.findIndex((l) => l.id === id);
    if (idx === -1) return false;
    const [removed] = db.leads.splice(idx, 1);
    appendAuditLog(db, {
      actorId: auth.user.id,
      actorEmail: auth.user.email,
      actorRole: auth.user.role,
      action: "LEAD_DELETED",
      resource: "lead",
      resourceId: id,
      details: `Removed lead ${removed.fullName} (${removed.phoneNormalized}).`,
      status: "SUCCESS",
    });
    return true;
  });

  if (!deleted) {
    return NextResponse.json({ error: "Lead not found." }, { status: 404 });
  }
  return NextResponse.json({ success: true });
}
