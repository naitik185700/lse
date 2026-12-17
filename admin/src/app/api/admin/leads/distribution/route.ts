import { NextResponse } from "next/server";
import { appendAuditLog, mutateDatabase, readDatabase } from "@shared/db/store";
import type { LeadDistributionConfig } from "@shared/types/domain";
import { requireApiAuth } from "@/lib/auth";

export async function GET(request: Request) {
  const auth = await requireApiAuth(request, "leads:distribute");
  if (!auth.ok) return auth.response;

  const db = await readDatabase();
  const unassignedCount = db.leads.filter((l) => !l.assignedToId && l.status !== "LOST").length;
  return NextResponse.json({
    config: db.leadDistribution,
    employees: db.employees,
    unassignedCount,
  });
}

export async function PUT(request: Request) {
  const auth = await requireApiAuth(request, "leads:distribute");
  if (!auth.ok) return auth.response;

  const body = (await request.json()) as Partial<LeadDistributionConfig>;

  const config = await mutateDatabase((db) => {
    db.leadDistribution = {
      ...db.leadDistribution,
      ...body,
    };
    appendAuditLog(db, {
      actorId: auth.user.id,
      actorEmail: auth.user.email,
      actorRole: auth.user.role,
      action: "LEAD_DISTRIBUTION_CONFIG_UPDATED",
      resource: "leadDistribution",
      details: `Updated distribution mode=${db.leadDistribution.mode}, autoAssign=${db.leadDistribution.autoAssignOnCapture}.`,
      status: "SUCCESS",
    });
    return db.leadDistribution;
  });

  return NextResponse.json({ config });
}

export async function POST(request: Request) {
  const auth = await requireApiAuth(request, "leads:distribute");
  if (!auth.ok) return auth.response;

  const result = await mutateDatabase((db) => {
    const cfg = db.leadDistribution;
    const eligible = db.employees.filter(
      (e) => e.active && cfg.eligibleRoles.includes(e.role)
    );
    if (eligible.length === 0) {
      return { assignedCount: 0, message: "No eligible active employees available." };
    }

    const unassigned = db.leads.filter((l) => !l.assignedToId && l.status !== "LOST");
    let assignedCount = 0;

    for (const lead of unassigned) {
      const candidates = eligible.filter(
        (e) =>
          e.activeAssignedLeads <
          Math.min(e.dailyLeadQuota || 999, cfg.maxActiveLeadsPerAgent || 999)
      );
      if (candidates.length === 0) break;

      let chosen = candidates[0];
      if (cfg.mode === "WORKLOAD_BALANCED") {
        chosen = [...candidates].sort(
          (a, b) => a.activeAssignedLeads - b.activeAssignedLeads
        )[0];
      } else {
        cfg.lastAssignedIndex = (cfg.lastAssignedIndex + 1) % eligible.length;
        const rr = eligible[cfg.lastAssignedIndex];
        chosen = candidates.includes(rr) ? rr : candidates[0];
      }

      lead.assignedToId = chosen.id;
      lead.assignedToName = chosen.name;
      lead.updatedAt = new Date().toISOString();
      chosen.activeAssignedLeads += 1;
      assignedCount += 1;
    }

    appendAuditLog(db, {
      actorId: auth.user.id,
      actorEmail: auth.user.email,
      actorRole: auth.user.role,
      action: "LEAD_BULK_DISTRIBUTED",
      resource: "leads",
      details: `Distributed ${assignedCount} unassigned leads using ${cfg.mode}.`,
      status: "SUCCESS",
    });

    return { assignedCount };
  });

  return NextResponse.json(result);
}
