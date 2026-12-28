import { NextResponse } from "next/server";
import { createOrMergeLead, parseAdminDomain, readDatabase } from "@shared/db/store";
import type { LeadSource, SiteDomain } from "@shared/types/domain";
import { requireApiAuth } from "@/lib/auth";

export async function GET(request: Request) {
  const auth = await requireApiAuth(request, "leads:read");
  if (!auth.ok) return auth.response;

  const { searchParams } = new URL(request.url);
  const q = (searchParams.get("q") || "").trim().toLowerCase();
  const domainFilter = (searchParams.get("domain") || "ALL").trim().toLowerCase();
  const status = (searchParams.get("status") || "").trim();
  const source = (searchParams.get("source") || "").trim();
  const assignedTo = (searchParams.get("assignedTo") || "").trim();
  const dateFrom = (searchParams.get("dateFrom") || "").trim();
  const dateTo = (searchParams.get("dateTo") || "").trim();
  const page = Math.max(1, Number(searchParams.get("page") || 1));
  const pageSize = Math.min(50, Math.max(5, Number(searchParams.get("pageSize") || 15)));

  const db = await readDatabase();
  const domainCounts = {
    all: db.leads.length,
    in: db.leads.filter((l) => (l.domain || "in") === "in").length,
    com: db.leads.filter((l) => l.domain === "com").length,
  };

  const filtered = db.leads.filter((lead) => {
    const leadDomain = lead.domain || "in";
    if ((domainFilter === "in" || domainFilter === "com") && leadDomain !== domainFilter) {
      return false;
    }
    if (status && status !== "ALL" && lead.status !== status) return false;
    if (source && source !== "ALL" && lead.source !== source) return false;
    if (assignedTo && assignedTo !== "ALL") {
      if (assignedTo === "UNASSIGNED" && lead.assignedToId) return false;
      if (assignedTo !== "UNASSIGNED" && lead.assignedToId !== assignedTo) return false;
    }
    if (dateFrom && lead.createdAt.slice(0, 10) < dateFrom) return false;
    if (dateTo && lead.createdAt.slice(0, 10) > dateTo) return false;
    if (q) {
      const hay = `${lead.fullName} ${lead.phone} ${lead.email} ${lead.city} ${lead.loanType}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const start = (page - 1) * pageSize;
  const items = filtered.slice(start, start + pageSize);

  return NextResponse.json({
    leads: items,
    total,
    domainCounts,
    page,
    pageSize,
    totalPages,
    employees: db.employees,
  });
}

export async function POST(request: Request) {
  const auth = await requireApiAuth(request, "leads:write");
  if (!auth.ok) return auth.response;

  try {
    const body = (await request.json()) as {
      domain?: SiteDomain;
      fullName?: string;
      phone?: string;
      email?: string;
      loanType?: string;
      debtAmount?: string;
      city?: string;
      message?: string;
      source?: LeadSource;
      utmCampaign?: string;
    };

    if (!body.fullName?.trim() || !body.phone?.trim()) {
      return NextResponse.json(
        { error: "Full name and phone number are required." },
        { status: 400 }
      );
    }

    const domain = parseAdminDomain(body.domain);
    const result = await createOrMergeLead({
      domain,
      fullName: body.fullName,
      phone: body.phone,
      email: body.email,
      loanType: body.loanType,
      debtAmount: body.debtAmount,
      city: body.city,
      message: body.message,
      source: body.source || "MANUAL",
      utmCampaign: body.utmCampaign,
      actorId: auth.user.id,
      actorEmail: auth.user.email,
      actorRole: auth.user.role,
    });

    return NextResponse.json(result, { status: result.isDuplicate ? 200 : 201 });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to create lead.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
