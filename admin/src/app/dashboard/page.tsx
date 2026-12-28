import React from "react";
import Link from "next/link";
import {
  Users,
  UserPlus,
  Briefcase,
  Scale,
  ShieldAlert,
  BookOpen,
  IndianRupee,
  Activity,
  ArrowRight,
  Clock,
} from "lucide-react";
import { getCmsForDomain, readDatabase } from "@shared/db/store";
import { formatINR } from "@shared/domain/settlement";
import DomainBadge from "@/components/ui/DomainBadge";
import StatusBadge from "@/components/ui/StatusBadge";
import { requireServerAuth } from "@/lib/auth";

export default async function DashboardOverviewPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { user } = await requireServerAuth("dashboard:view");
  const params = await searchParams;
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
  const publishedBlogs =
    db.cms.blogs.filter((b) => !b.status || b.status === "PUBLISHED").length +
    comCms.blogs.filter((b) => !b.status || b.status === "PUBLISHED").length;
  const pipelineValue = Math.max(
    db.leads.filter((l) => l.status !== "LOST").reduce((a, b) => a + (b.debtAmountNumeric || 0), 0),
    db.clients.reduce((a, b) => a + (b.totalDebt || 0), 0)
  );

  const kpis = [
    { label: "Total Leads", value: String(totalLeads), icon: Users, href: "/dashboard/leads", accent: "text-sky-700 bg-sky-50" },
    { label: "New Leads Today", value: String(newLeadsToday), icon: UserPlus, href: "/dashboard/leads", accent: "text-emerald-700 bg-emerald-50" },
    { label: "Onboarded Clients", value: String(onboardedClients), icon: Briefcase, href: "/dashboard/crm/clients", accent: "text-teal-700 bg-teal-50" },
    { label: "Active Legal Cases", value: String(activeLegalCases), icon: Scale, href: "/dashboard/crm/legal-cases", accent: "text-indigo-700 bg-indigo-50" },
    { label: "Harassment Cases", value: String(harassmentCases), icon: ShieldAlert, href: "/dashboard/crm/harassment", accent: "text-rose-700 bg-rose-50" },
    { label: "Published Blogs", value: String(publishedBlogs), icon: BookOpen, href: "/dashboard/blog", accent: "text-amber-700 bg-amber-50" },
    { label: "Settlement Pipeline", value: formatINR(pipelineValue), icon: IndianRupee, href: "/dashboard/ceo", accent: "text-emerald-800 bg-emerald-50" },
  ];

  return (
    <div className="space-y-6">
      {params.error === "forbidden" && (
        <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-medium">
          Access restricted: your role ({user.role.replace(/_/g, " ")}) does not have permission for the requested module.
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            Executive Operations Overview
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Live CRM pipeline (.IN: {leadsIn} leads • .COM: {leadsCom} leads), legal cases, and dual-site CMS activity.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/dashboard/leads"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-semibold shadow-xs"
          >
            <span>Open Lead Desk</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.label}
              href={card.href}
              className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs hover:border-emerald-300 hover:shadow-md transition-all flex items-start justify-between"
            >
              <div>
                <p className="text-xs font-medium text-slate-500">{card.label}</p>
                <p className="text-2xl font-extrabold text-slate-900 mt-1 tracking-tight">
                  {card.value}
                </p>
              </div>
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${card.accent}`}>
                <Icon className="w-5 h-5" />
              </div>
            </Link>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Recent Leads */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900">Recent Incoming Leads</h2>
            <Link href="/dashboard/leads" className="text-xs font-semibold text-emerald-700 hover:underline">
              View All →
            </Link>
          </div>
          <div className="divide-y divide-slate-100">
            {db.leads.slice(0, 6).map((lead) => (
              <div key={lead.id} className="px-5 py-3.5 flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <DomainBadge domain={lead.domain} />
                    <p className="text-sm font-semibold text-slate-900 truncate">{lead.fullName}</p>
                  </div>
                  <p className="text-xs text-slate-500 truncate">
                    {lead.phoneNormalized} • {lead.loanType} • {lead.debtAmount || "Amount N/A"}
                  </p>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <StatusBadge value={lead.status} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Audit Activity */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Activity className="w-4 h-4 text-emerald-600" />
              <h2 className="text-sm font-bold text-slate-900">Recent Activity & Audit Feed</h2>
            </div>
            <span className="text-[11px] text-slate-400">Immutable</span>
          </div>
          <div className="divide-y divide-slate-100 max-h-[380px] overflow-y-auto">
            {db.auditLogs.slice(0, 10).map((entry) => (
              <div key={entry.id} className="px-5 py-3 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-800">{entry.action}</span>
                  <StatusBadge value={entry.status} />
                </div>
                <p className="text-xs text-slate-600 leading-snug">{entry.details}</p>
                <p className="text-[10px] text-slate-400 flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  <span>
                    {entry.actorEmail} • {new Date(entry.timestamp).toLocaleString()}
                  </span>
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
