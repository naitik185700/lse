import { NextResponse } from "next/server";
import { getCmsForDomain, readDatabase } from "@shared/db/store";
import { calculateSettlementEstimate } from "@shared/domain/settlement";
import { requireApiAuth } from "@/lib/auth";

export async function GET(request: Request) {
  const auth = await requireApiAuth(request, "dashboard:view");
  if (!auth.ok) return auth.response;

  const db = await readDatabase();
  const comCms = getCmsForDomain(db, "com");
  const todayIso = new Date().toISOString().slice(0, 10);

  const totalLeads = db.leads.length;
  const leadsIn = db.leads.filter((l) => (l.domain || "in") === "in").length;
  const leadsCom = db.leads.filter((l) => l.domain === "com").length;
  const newLeadsToday = db.leads.filter((l) => l.createdAt.slice(0, 10) === todayIso).length;
  const onboardedClients = db.clients.length;
  const activeLegalCases = db.legalCases.filter(
    (c) => c.status !== "SETTLED" && c.status !== "DISPOSED"
  ).length;
  const harassmentCases = db.harassmentCases.filter((h) => h.status !== "RESOLVED").length;
  const publishedBlogsIn = db.cms.blogs.filter(
    (b) => !b.status || b.status === "PUBLISHED"
  ).length;
  const publishedBlogsCom = comCms.blogs.filter(
    (b) => !b.status || b.status === "PUBLISHED"
  ).length;
  const publishedBlogs = publishedBlogsIn + publishedBlogsCom;

  const pipelineDebtValue = db.leads
    .filter((l) => l.status !== "LOST")
    .reduce((acc, l) => acc + (l.debtAmountNumeric || 0), 0);

  const clientPipelineValue = db.clients.reduce((acc, c) => acc + (c.totalDebt || 0), 0);
  const totalPipelineValue = Math.max(pipelineDebtValue, clientPipelineValue);
  const totalFeesCollected = db.payments
    .filter((p) => p.status === "PAID")
    .reduce((acc, p) => acc + p.totalAmount, 0);

  const estimatedAggregateSettlement = calculateSettlementEstimate(
    0,
    totalPipelineValue,
    12,
    db.financialSettings.baselineSettlementWaiverRate
  );

  const leadsByStatus = db.leads.reduce<Record<string, number>>((acc, l) => {
    acc[l.status] = (acc[l.status] || 0) + 1;
    return acc;
  }, {});

  const leadsBySource = db.leads.reduce<Record<string, number>>((acc, l) => {
    acc[l.source] = (acc[l.source] || 0) + 1;
    return acc;
  }, {});

  return NextResponse.json({
    kpis: {
      totalLeads,
      leadsIn,
      leadsCom,
      newLeadsToday,
      onboardedClients,
      activeLegalCases,
      harassmentCases,
      publishedBlogs,
      publishedBlogsIn,
      publishedBlogsCom,
      settlementPipelineValue: totalPipelineValue,
      estimatedSettlementRecovery: estimatedAggregateSettlement.settlementAmount,
      totalFeesCollected,
      pendingDeadlines: db.statutoryDeadlines.filter((d) => !d.completed).length,
      pendingFollowUps: db.followUps.filter((f) => f.status === "PENDING").length,
    },
    leadsByStatus,
    leadsBySource,
    employees: db.employees,
    campaigns: db.campaigns,
    recentAuditLogs: db.auditLogs.slice(0, 15),
    recentLeads: db.leads.slice(0, 6),
  });
}
