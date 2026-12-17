import React from "react";
import { TrendingUp, IndianRupee, Users, ShieldCheck, Megaphone } from "lucide-react";
import { readDatabase } from "@shared/db/store";
import { calculateSettlementEstimate, formatINR } from "@shared/domain/settlement";
import { requireServerAuth } from "@/lib/auth";
import StatusBadge from "@/components/ui/StatusBadge";

export default async function CeoIntelligencePage() {
  await requireServerAuth("ceo:view");
  const db = await readDatabase();

  const totalDebtUnderMgmt = db.clients.reduce((s, c) => s + c.totalDebt, 0);
  const estSettlement = calculateSettlementEstimate(
    0,
    totalDebtUnderMgmt,
    12,
    db.financialSettings.baselineSettlementWaiverRate
  );
  const totalRevenueCollected = db.payments
    .filter((p) => p.status === "PAID")
    .reduce((s, p) => s + p.totalAmount, 0);
  const projectedSuccessFees = Math.round(
    (estSettlement.totalSavings * db.financialSettings.defaultSuccessFeePercent) / 100
  );

  const statusBreakdown = ["NEW", "CONTACTED", "QUALIFIED", "ONBOARDED", "SETTLED", "LOST"].map(
    (status) => ({
      status,
      count: db.leads.filter((l) => l.status === status).length,
    })
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
          CEO Executive Intelligence
        </h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Settlement portfolio economics, conversion velocity, team output, and campaign ROI.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Debt Portfolio Under Resolution</span>
            <TrendingUp className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-2xl font-extrabold text-slate-900 mt-2">
            {formatINR(totalDebtUnderMgmt)}
          </p>
          <p className="text-[11px] text-emerald-700 mt-1">
            Est. Client Savings: {formatINR(estSettlement.totalSavings)}
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Realized Advisory Revenue</span>
            <IndianRupee className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-2xl font-extrabold text-slate-900 mt-2">
            {formatINR(totalRevenueCollected)}
          </p>
          <p className="text-[11px] text-slate-500 mt-1">
            Projected Success Fee Pool: {formatINR(projectedSuccessFees)}
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Conversion Funnel</span>
            <Users className="w-4 h-4 text-sky-600" />
          </div>
          <p className="text-2xl font-extrabold text-slate-900 mt-2">
            {db.leads.length > 0
              ? `${Math.round(
                  (db.leads.filter((l) => l.status === "ONBOARDED" || l.status === "SETTLED")
                    .length /
                    db.leads.length) *
                    100
                )}%`
              : "0%"}
          </p>
          <p className="text-[11px] text-slate-500 mt-1">
            {db.clients.length} Active / Settled Clients
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>RBI Compliance Posture</span>
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-2xl font-extrabold text-slate-900 mt-2">
            {db.complianceRecords.filter((c) => c.status === "COMPLIANT").length}/
            {db.complianceRecords.length}
          </p>
          <p className="text-[11px] text-slate-500 mt-1">
            {db.harassmentCases.filter((h) => h.status !== "RESOLVED").length} active anti-harassment escalations
          </p>
        </div>
      </div>

      {/* Funnel & Team */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
          <h2 className="text-sm font-bold text-slate-900">Lead Pipeline Breakdown</h2>
          <div className="space-y-3">
            {statusBreakdown.map((row) => {
              const pct = db.leads.length ? Math.round((row.count / db.leads.length) * 100) : 0;
              return (
                <div key={row.status} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <StatusBadge value={row.status} />
                    <span className="font-semibold text-slate-700">
                      {row.count} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full bg-emerald-600 rounded-full"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900">Advisor & Sales Performance</h2>
            <Megaphone className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="py-2">Staff</th>
                  <th className="py-2">Role</th>
                  <th className="py-2 text-right">Assigned</th>
                  <th className="py-2 text-right">Conversions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {db.employees.map((emp) => (
                  <tr key={emp.id}>
                    <td className="py-2.5 font-semibold text-slate-900">{emp.name}</td>
                    <td className="py-2.5 text-slate-500">{emp.role.replace(/_/g, " ")}</td>
                    <td className="py-2.5 text-right">{emp.activeAssignedLeads}</td>
                    <td className="py-2.5 text-right font-semibold text-emerald-700">
                      {emp.conversionsCount}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
